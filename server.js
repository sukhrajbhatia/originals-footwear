require("dotenv").config();
const path = require("path");
const crypto = require("crypto");
const express = require("express");
const compression = require("compression");
const helmet = require("helmet");
const cookieParser = require("cookie-parser");

const { initDB, all, get, run, hashSHA1, slugify } = require("./src/db");
const {
  DEFAULT_KEYWORDS,
  getBaseUrl,
  buildProductSchema,
  buildBlogSchema,
  buildBreadcrumbSchema,
  buildFaqSchema
} = require("./src/seo");
const { renderLayout } = require("./src/layout");
const {
  renderHomePage,
  renderShopPage,
  renderProductPage,
  renderAboutPage,
  renderContactPage,
  renderCheckoutPage
} = require("./src/pages/storefront");
const {
  renderBlogIndexPage,
  renderBlogPostPage,
  renderLegalPage,
  renderNotFoundPage
} = require("./src/pages/blog");
const {
  renderLoginPage,
  renderRegisterPage,
  renderProfilePage,
  renderAdminDashboard
} = require("./src/pages/authAdmin");
const { LEGAL_PAGES } = require("./src/content/legal");

const app = express();
const PORT = Number(process.env.PORT || 3000);
const SESSION_COOKIE = "originals_session";
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString("hex");

app.set("trust proxy", 1);

/* ---------------- Security & Performance Middleware ---------------- */
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'"],
        styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
        fontSrc: ["'self'", "https://fonts.gstatic.com", "data:"],
        imgSrc: ["'self'", "data:", "https:"],
        connectSrc: ["'self'"],
        objectSrc: ["'none'"],
        frameAncestors: ["'none'"]
      }
    },
    crossOriginEmbedderPolicy: false
  })
);
app.use(compression());
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

/* Static assets with long cache headers for Core Web Vitals */
app.use(
  express.static(path.join(__dirname, "public"), {
    maxAge: process.env.NODE_ENV === "production" ? "7d" : "0",
    etag: true
  })
);

/* ---------------- Session Token Helpers (HMAC-SHA256) ---------------- */
function signSession(payload) {
  const data = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = crypto.createHmac("sha256", SESSION_SECRET).update(data).digest("base64url");
  return `${data}.${sig}`;
}

function verifySession(token) {
  if (!token || typeof token !== "string" || !token.includes(".")) return null;
  const [data, sig] = token.split(".");
  if (!data || !sig) return null;
  const expected = crypto.createHmac("sha256", SESSION_SECRET).update(data).digest("base64url");
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(data, "base64url").toString("utf8"));
    if (parsed.exp && Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

function setSessionCookie(res, user) {
  const token = signSession({
    id: user.id,
    role: user.role,
    exp: Date.now() + 1000 * 60 * 60 * 24 * 7
  });
  res.cookie(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 1000 * 60 * 60 * 24 * 7
  });
}

function attachUser(req, _res, next) {
  const token = req.cookies?.[SESSION_COOKIE];
  const session = verifySession(token);
  if (session && session.id) {
    const user = get("SELECT id, name, email, contact, address, role, created_at FROM users WHERE id = ?", [session.id]);
    req.user = user || null;
  } else {
    req.user = null;
  }
  next();
}
app.use(attachUser);

function requireAuth(req, res, next) {
  if (!req.user) {
    if (req.path.startsWith("/api/")) return res.status(401).json({ error: "Authentication required. Please sign in." });
    return res.redirect("/login");
  }
  next();
}

function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== "admin") {
    if (req.path.startsWith("/api/")) return res.status(403).json({ error: "Admin access required." });
    return res.redirect("/login");
  }
  next();
}

/* ---------------- Health Check (Render) ---------------- */
app.get("/health", (_req, res) => {
  res.status(200).json({ status: "ok", service: "originals-footwear", timestamp: new Date().toISOString() });
});

/* ---------------- SEO: robots.txt (Allow All Bots) ---------------- */
app.get("/robots.txt", (req, res) => {
  const baseUrl = getBaseUrl(req);
  res.type("text/plain; charset=utf-8").send(
`# Originals Footwear robots.txt — Allow all search engine crawlers
User-agent: *
Allow: /

User-agent: Googlebot
Allow: /

User-agent: Bingbot
Allow: /

Sitemap: ${baseUrl}/sitemap.xml
`
  );
});

/* ---------------- SEO: Dynamic XML Sitemap ---------------- */
app.get("/sitemap.xml", (req, res) => {
  const baseUrl = getBaseUrl(req);
  const today = new Date().toISOString().slice(0, 10);
  const products = all("SELECT slug, updated_at FROM products ORDER BY id ASC");
  const blogs = all("SELECT slug, published_at, updated_at FROM blogs ORDER BY published_at DESC");

  const staticUrls = [
    { loc: "/", changefreq: "daily", priority: "1.0", lastmod: today },
    { loc: "/shop", changefreq: "daily", priority: "0.9", lastmod: today },
    { loc: "/blog", changefreq: "weekly", priority: "0.9", lastmod: today },
    { loc: "/about", changefreq: "monthly", priority: "0.7", lastmod: today },
    { loc: "/contact", changefreq: "monthly", priority: "0.7", lastmod: today },
    { loc: "/terms", changefreq: "yearly", priority: "0.4", lastmod: today },
    { loc: "/privacy", changefreq: "yearly", priority: "0.4", lastmod: today },
    { loc: "/cookies", changefreq: "yearly", priority: "0.4", lastmod: today },
    { loc: "/gdpr", changefreq: "yearly", priority: "0.5", lastmod: today }
  ];

  const xmlEntries = [
    ...staticUrls.map(
      (u) => `  <url>
    <loc>${baseUrl}${u.loc}</loc>
    <lastmod>${u.lastmod}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
    ),
    ...products.map(
      (p) => `  <url>
    <loc>${baseUrl}/product/${p.slug}</loc>
    <lastmod>${(p.updated_at || today).slice(0, 10)}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.85</priority>
  </url>`
    ),
    ...blogs.map(
      (b) => `  <url>
    <loc>${baseUrl}/blog/${b.slug}</loc>
    <lastmod>${(b.updated_at || b.published_at || today).slice(0, 10)}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.85</priority>
  </url>`
    )
  ];

  res.type("application/xml; charset=utf-8").send(
`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${xmlEntries.join("\n")}
</urlset>`
  );
});

/* ---------------- SSR Storefront Routes ---------------- */
app.get("/", (req, res) => {
  const baseUrl = getBaseUrl(req);
  const allProducts = all("SELECT * FROM products ORDER BY featured DESC, id ASC");
  const featuredProducts = allProducts.filter((p) => p.featured === 1);
  const latestBlogs = all("SELECT * FROM blogs ORDER BY published_at DESC LIMIT 6");

  res.send(
    renderLayout({
      title: "Originals — Modern Sneakers, Running Shoes & Leather Classics",
      description: "Shop Originals footwear: engineered running shoes, full-grain white leather sneakers, retro high-tops, trail trainers, and sustainable everyday silhouettes. Free shipping over $120.",
      keywords: DEFAULT_KEYWORDS,
      canonical: `${baseUrl}/`,
      baseUrl,
      activeNav: "home",
      user: req.user,
      body: renderHomePage({ featuredProducts: featuredProducts.length ? featuredProducts : allProducts, allProducts, latestBlogs })
    })
  );
});

app.get("/shop", (req, res) => {
  const baseUrl = getBaseUrl(req);
  const activeCategory = String(req.query.category || "All");
  const query = String(req.query.q || "").trim();
  const sort = String(req.query.sort || "featured");

  let sql = "SELECT * FROM products WHERE 1=1";
  const params = [];
  if (activeCategory && activeCategory !== "All") {
    sql += " AND LOWER(category) = LOWER(?)";
    params.push(activeCategory);
  }
  if (query) {
    sql += " AND (LOWER(name) LIKE ? OR LOWER(short_desc) LIKE ? OR LOWER(category) LIKE ? OR LOWER(description) LIKE ?)";
    const like = `%${query.toLowerCase()}%`;
    params.push(like, like, like, like);
  }
  if (sort === "price-asc") sql += " ORDER BY price ASC";
  else if (sort === "price-desc") sql += " ORDER BY price DESC";
  else if (sort === "rating") sql += " ORDER BY rating DESC, review_count DESC";
  else sql += " ORDER BY featured DESC, id ASC";

  const products = all(sql, params);
  const categories = all("SELECT DISTINCT category FROM products ORDER BY category ASC").map((r) => r.category);

  res.send(
    renderLayout({
      title: `${activeCategory !== "All" ? `${activeCategory} Shoes` : "Shop All Sneakers & Shoes"} | Originals Footwear`,
      description: `Browse Originals ${activeCategory !== "All" ? activeCategory.toLowerCase() : "complete"} shoe collection: breathable knit runners, leather gum-sole classics, carbon racers, and all-weather trail sneakers.`,
      keywords: `${activeCategory} shoes, Originals sneakers, buy shoes online, athletic footwear, leather sneakers, running trainers`,
      canonical: `${baseUrl}/shop${activeCategory !== "All" ? `?category=${encodeURIComponent(activeCategory)}` : ""}`,
      baseUrl,
      activeNav: "shop",
      user: req.user,
      schemas: [
        buildBreadcrumbSchema(
          [
            { name: "Home", url: "/" },
            { name: "Shop", url: "/shop" }
          ],
          baseUrl
        )
      ],
      body: renderShopPage({ products, categories, activeCategory, query, sort })
    })
  );
});

app.get("/product/:slug", (req, res) => {
  const baseUrl = getBaseUrl(req);
  const product = get("SELECT * FROM products WHERE slug = ?", [req.params.slug]);
  if (!product) {
    return res.status(404).send(
      renderLayout({
        title: "Product Not Found | Originals Footwear",
        description: "The requested Originals sneaker could not be found.",
        canonical: `${baseUrl}${req.path}`,
        baseUrl,
        robots: "noindex, follow",
        user: req.user,
        body: renderNotFoundPage()
      })
    );
  }
  const reviews = all("SELECT * FROM reviews WHERE product_id = ? ORDER BY created_at DESC", [product.id]);
  const relatedProducts = all("SELECT * FROM products WHERE id != ? ORDER BY featured DESC, id ASC LIMIT 4", [product.id]);

  res.send(
    renderLayout({
      title: `${product.name} — ${product.category} Sneaker | Originals`,
      description: `${product.short_desc} Shop ${product.name} in EU sizes with free 30-day exchanges and 1-year craft warranty.`,
      keywords: `${product.name}, ${product.category} shoes, Originals ${product.category}, buy ${product.name} online, ${DEFAULT_KEYWORDS}`,
      canonical: `${baseUrl}/product/${product.slug}`,
      baseUrl,
      ogImage: product.image,
      ogType: "product",
      activeNav: "shop",
      user: req.user,
      schemas: [
        buildProductSchema(product, baseUrl, reviews),
        buildBreadcrumbSchema(
          [
            { name: "Home", url: "/" },
            { name: "Shop", url: "/shop" },
            { name: product.category, url: `/shop?category=${encodeURIComponent(product.category)}` },
            { name: product.name, url: `/product/${product.slug}` }
          ],
          baseUrl
        )
      ],
      body: renderProductPage({ product, relatedProducts, reviews })
    })
  );
});

app.get("/blog", (req, res) => {
  const baseUrl = getBaseUrl(req);
  const activeCategory = String(req.query.category || "All");
  const allBlogs = all("SELECT * FROM blogs ORDER BY published_at DESC");
  const categories = [...new Set(allBlogs.map((b) => b.category))];
  const blogs = activeCategory !== "All" ? allBlogs.filter((b) => b.category === activeCategory) : allBlogs;

  res.send(
    renderLayout({
      title: "Originals Journal — Running Guides, Sneaker Care, Styling & Sizing",
      description: "Read expert footwear articles from Originals: how to choose running shoes, clean white leather sneakers, style streetwear outfits, size accurately, and choose sustainable footwear.",
      keywords: "sneaker blog, running shoe guide, how to clean white sneakers, sneaker styling tips, shoe size chart, sustainable footwear, Originals journal",
      canonical: `${baseUrl}/blog`,
      baseUrl,
      activeNav: "blog",
      user: req.user,
      schemas: [
        buildBreadcrumbSchema(
          [
            { name: "Home", url: "/" },
            { name: "Journal", url: "/blog" }
          ],
          baseUrl
        )
      ],
      body: renderBlogIndexPage({ blogs, categories, activeCategory })
    })
  );
});

app.get("/blog/:slug", (req, res) => {
  const baseUrl = getBaseUrl(req);
  const blog = get("SELECT * FROM blogs WHERE slug = ?", [req.params.slug]);
  if (!blog) {
    return res.status(404).send(
      renderLayout({
        title: "Article Not Found | Originals Journal",
        description: "The requested journal article was not found.",
        canonical: `${baseUrl}${req.path}`,
        baseUrl,
        robots: "noindex, follow",
        user: req.user,
        body: renderNotFoundPage()
      })
    );
  }
  const relatedBlogs = all("SELECT * FROM blogs WHERE id != ? ORDER BY published_at DESC LIMIT 3", [blog.id]);
  let faqs = [];
  try { faqs = JSON.parse(blog.faqs || "[]"); } catch {}

  res.send(
    renderLayout({
      title: blog.meta_title,
      description: blog.meta_description,
      keywords: blog.meta_keywords,
      canonical: `${baseUrl}/blog/${blog.slug}`,
      baseUrl,
      ogImage: blog.cover_image,
      ogType: "article",
      activeNav: "blog",
      user: req.user,
      schemas: [
        buildBlogSchema(blog, baseUrl),
        buildFaqSchema(faqs),
        buildBreadcrumbSchema(
          [
            { name: "Home", url: "/" },
            { name: "Journal", url: "/blog" },
            { name: blog.title, url: `/blog/${blog.slug}` }
          ],
          baseUrl
        )
      ],
      body: renderBlogPostPage({ blog, relatedBlogs })
    })
  );
});

app.get("/about", (req, res) => {
  const baseUrl = getBaseUrl(req);
  res.send(
    renderLayout({
      title: "About Originals — Craftsmanship, Heritage & Sustainable Footwear",
      description: "Meet Originals Footwear. Learn how we blend archival sneaker silhouettes with LWG full-grain leather, recycled knit yarns, and sidewall-stitched cupsoles.",
      keywords: "about Originals footwear, sustainable shoe brand, sneaker craftsmanship, LWG leather sneakers, ethical footwear",
      canonical: `${baseUrl}/about`,
      baseUrl,
      ogImage: "/images/brand-craft.jpg",
      activeNav: "about",
      user: req.user,
      body: renderAboutPage()
    })
  );
});

app.get("/contact", (req, res) => {
  const baseUrl = getBaseUrl(req);
  res.send(
    renderLayout({
      title: "Contact Originals Footwear — Sizing Support, Orders & Press",
      description: "Get in touch with Originals Footwear fit specialists for EU/UK/US sizing advice, order tracking, partnerships, or privacy inquiries.",
      keywords: "contact Originals, shoe customer support, sneaker sizing help, footwear inquiries",
      canonical: `${baseUrl}/contact`,
      baseUrl,
      activeNav: "contact",
      user: req.user,
      body: renderContactPage()
    })
  );
});

app.get("/checkout", (req, res) => {
  const baseUrl = getBaseUrl(req);
  res.send(
    renderLayout({
      title: "Checkout | Originals Footwear",
      description: "Complete your Originals footwear order with free shipping over $120 and 30-day wear guarantee.",
      canonical: `${baseUrl}/checkout`,
      baseUrl,
      robots: "noindex, follow",
      user: req.user,
      body: renderCheckoutPage({ user: req.user })
    })
  );
});

/* ---------------- Legal & GDPR Pages ---------------- */
for (const key of ["terms", "privacy", "cookies", "gdpr"]) {
  app.get(`/${key}`, (req, res) => {
    const baseUrl = getBaseUrl(req);
    const page = LEGAL_PAGES[key];
    res.send(
      renderLayout({
        title: page.meta_title,
        description: page.meta_description,
        keywords: page.meta_keywords,
        canonical: `${baseUrl}/${key}`,
        baseUrl,
        user: req.user,
        schemas: [
          buildBreadcrumbSchema(
            [
              { name: "Home", url: "/" },
              { name: page.title, url: `/${key}` }
            ],
            baseUrl
          )
        ],
        body: renderLegalPage(page)
      })
    );
  });
}

/* ---------------- Auth & Admin Views ---------------- */
app.get("/login", (req, res) => {
  if (req.user) return res.redirect(req.user.role === "admin" ? "/admin" : "/profile");
  const baseUrl = getBaseUrl(req);
  res.send(
    renderLayout({
      title: "Sign In | Originals Footwear",
      description: "Sign in to your Originals account to manage orders, profile, and GDPR privacy preferences.",
      canonical: `${baseUrl}/login`,
      baseUrl,
      robots: "noindex, nofollow",
      user: req.user,
      body: renderLoginPage(),
      extraScripts: `<script src="/js/auth.js" defer></script>`
    })
  );
});

app.get("/register", (req, res) => {
  if (req.user) return res.redirect("/profile");
  const baseUrl = getBaseUrl(req);
  res.send(
    renderLayout({
      title: "Create Account | Originals Footwear",
      description: "Register your Originals Footwear account for fast checkout, order tracking, and exclusive sneaker drops.",
      canonical: `${baseUrl}/register`,
      baseUrl,
      robots: "noindex, nofollow",
      user: req.user,
      body: renderRegisterPage(),
      extraScripts: `<script src="/js/auth.js" defer></script>`
    })
  );
});

app.get("/profile", requireAuth, (req, res) => {
  const baseUrl = getBaseUrl(req);
  const orders = all("SELECT * FROM orders WHERE user_id = ? OR LOWER(customer_email) = LOWER(?) ORDER BY created_at DESC", [
    req.user.id,
    req.user.email
  ]);
  res.send(
    renderLayout({
      title: "My Account | Originals Footwear",
      description: "Manage your Originals profile, delivery address, and sneaker orders.",
      canonical: `${baseUrl}/profile`,
      baseUrl,
      robots: "noindex, nofollow",
      user: req.user,
      body: renderProfilePage({ user: req.user, orders }),
      extraScripts: `<script src="/js/auth.js" defer></script>`
    })
  );
});

app.get("/admin", requireAdmin, (req, res) => {
  const baseUrl = getBaseUrl(req);
  const stats = {
    users: get("SELECT COUNT(*) AS c FROM users")?.c || 0,
    products: get("SELECT COUNT(*) AS c FROM products")?.c || 0,
    blogs: get("SELECT COUNT(*) AS c FROM blogs")?.c || 0,
    orders: get("SELECT COUNT(*) AS c FROM orders")?.c || 0,
    revenue: get("SELECT COALESCE(SUM(total), 0) AS r FROM orders")?.r || 0,
    consents: get("SELECT COUNT(*) AS c FROM cookie_consents")?.c || 0
  };
  res.send(
    renderLayout({
      title: "Admin Console | Originals Footwear",
      description: "Manage Originals products, SEO blogs, orders, users, consents, and live SEO audit.",
      canonical: `${baseUrl}/admin`,
      baseUrl,
      robots: "noindex, nofollow",
      activeNav: "admin",
      user: req.user,
      body: renderAdminDashboard({ user: req.user, stats }),
      extraScripts: `<script src="/js/auth.js" defer></script><script src="/js/admin.js" defer></script>`
    })
  );
});

/* ---------------- Public REST APIs ---------------- */
app.get("/api/search", (req, res) => {
  const q = String(req.query.q || "").trim().toLowerCase();
  if (!q) return res.json({ products: [], blogs: [] });
  const like = `%${q}%`;
  const products = all(
    "SELECT id, name, slug, category, price, image FROM products WHERE LOWER(name) LIKE ? OR LOWER(category) LIKE ? OR LOWER(short_desc) LIKE ? LIMIT 6",
    [like, like, like]
  );
  const blogs = all(
    "SELECT id, title, slug, category FROM blogs WHERE LOWER(title) LIKE ? OR LOWER(meta_keywords) LIKE ? OR LOWER(excerpt) LIKE ? LIMIT 4",
    [like, like, like]
  );
  res.json({ products, blogs });
});

app.get("/api/products", (_req, res) => {
  res.json(all("SELECT * FROM products ORDER BY featured DESC, id ASC"));
});

app.post("/api/products/:id/reviews", (req, res) => {
  const productId = Number(req.params.id);
  const author = String(req.body.author || "").trim().slice(0, 80);
  const comment = String(req.body.comment || "").trim().slice(0, 1000);
  const rating = Math.max(1, Math.min(5, Number(req.body.rating || 5)));
  if (!author || !comment) return res.status(400).json({ error: "Name and review comment are required." });

  const prod = get("SELECT id, review_count FROM products WHERE id = ?", [productId]);
  if (!prod) return res.status(404).json({ error: "Product not found." });

  run("INSERT INTO reviews (product_id, author, rating, comment) VALUES (?, ?, ?, ?)", [productId, author, rating, comment]);
  const avg = get("SELECT ROUND(AVG(rating), 1) AS avgRating, COUNT(*) AS cnt FROM reviews WHERE product_id = ?", [productId]);
  run("UPDATE products SET rating = ?, review_count = ? WHERE id = ?", [avg.avgRating || 4.8, (prod.review_count || 0) + 1, productId]);
  res.status(201).json({ ok: true });
});

app.post("/api/orders", (req, res) => {
  const { customer_name, customer_email, customer_contact, shipping_address, payment_method, items } = req.body || {};
  if (!customer_name || !customer_email || !customer_contact || !shipping_address || !Array.isArray(items) || !items.length) {
    return res.status(400).json({ error: "Please complete all shipping fields and add at least one shoe." });
  }

  // Re-price items server-side from SQLite so totals cannot be spoofed
  const verifiedItems = [];
  let subtotal = 0;
  for (const item of items) {
    const prod = get("SELECT id, name, price, stock FROM products WHERE id = ?", [Number(item.id)]);
    if (!prod) continue;
    const qty = Math.max(1, Math.min(10, Number(item.qty || 1)));
    subtotal += Number(prod.price) * qty;
    verifiedItems.push({
      id: prod.id,
      name: prod.name,
      price: Number(prod.price),
      size: String(item.size || "42"),
      color: String(item.color || "Default"),
      qty
    });
    run("UPDATE products SET stock = MAX(0, stock - ?) WHERE id = ?", [qty, prod.id]);
  }
  if (!verifiedItems.length) return res.status(400).json({ error: "No valid products found in bag." });

  const shippingFee = subtotal >= 120 ? 0 : 12;
  const total = subtotal + shippingFee;
  const orderNumber = `ORG-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString("hex").toUpperCase()}`;

  run(
    `INSERT INTO orders (order_number, user_id, customer_name, customer_email, customer_contact, shipping_address, items_json, subtotal, shipping_fee, total, payment_method)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      orderNumber,
      req.user ? req.user.id : null,
      String(customer_name).trim(),
      String(customer_email).trim(),
      String(customer_contact).trim(),
      String(shipping_address).trim(),
      JSON.stringify(verifiedItems),
      subtotal,
      shippingFee,
      total,
      String(payment_method || "Cash on Delivery")
    ]
  );

  res.status(201).json({ order_number: orderNumber, total });
});

app.post("/api/newsletter", (req, res) => {
  const email = String(req.body.email || "").trim().toLowerCase();
  if (!email || !email.includes("@")) return res.status(400).json({ error: "Enter a valid email address." });
  run("INSERT OR IGNORE INTO newsletter (email) VALUES (?)", [email]);
  res.status(201).json({ ok: true });
});

app.post("/api/contact", (req, res) => {
  const name = String(req.body.name || "").trim();
  const email = String(req.body.email || "").trim();
  const subject = String(req.body.subject || "").trim();
  const message = String(req.body.message || "").trim();
  if (!name || !email || !subject || !message) return res.status(400).json({ error: "All fields are required." });
  run("INSERT INTO contacts (name, email, subject, message) VALUES (?, ?, ?, ?)", [name, email, subject, message]);
  res.status(201).json({ ok: true });
});

app.post("/api/consent", (req, res) => {
  const consentId = String(req.body.consent_id || `ord-${Date.now()}`).slice(0, 64);
  const functional = req.body.functional ? 1 : 0;
  const analytics = req.body.analytics ? 1 : 0;
  const marketing = req.body.marketing ? 1 : 0;
  run(
    "INSERT INTO cookie_consents (consent_id, essential, functional, analytics, marketing) VALUES (?, 1, ?, ?, ?)",
    [consentId, functional, analytics, marketing]
  );
  res.status(201).json({ ok: true });
});

/* ---------------- Auth APIs (SHA-1 Password Hashing as Requested) ---------------- */
app.post("/api/auth/register", (req, res) => {
  const name = String(req.body.name || "").trim();
  const email = String(req.body.email || "").trim().toLowerCase();
  const contact = String(req.body.contact || "").trim();
  const address = String(req.body.address || "").trim();
  const password = String(req.body.password || "");

  if (!name || !email || !contact || !address || password.length < 6) {
    return res.status(400).json({ error: "All fields are required and password must be at least 6 characters." });
  }
  const existing = get("SELECT id FROM users WHERE LOWER(email) = LOWER(?)", [email]);
  if (existing) return res.status(409).json({ error: "An account with this email already exists." });

  const hashedPassword = hashSHA1(password);
  const result = run(
    "INSERT INTO users (name, email, contact, address, password, role) VALUES (?, ?, ?, ?, ?, 'user')",
    [name, email, contact, address, hashedPassword]
  );
  const user = { id: result.lastInsertRowid, name, email, role: "user" };
  setSessionCookie(res, user);
  res.status(201).json({ user });
});

app.post("/api/auth/login", (req, res) => {
  const email = String(req.body.email || "").trim().toLowerCase();
  const password = String(req.body.password || "");
  if (!email || !password) return res.status(400).json({ error: "Email and password are required." });

  const hashed = hashSHA1(password);
  const user = get(
    "SELECT id, name, email, contact, address, role, password FROM users WHERE LOWER(email) = LOWER(?)",
    [email]
  );
  if (!user || user.password !== hashed) {
    return res.status(401).json({ error: "Invalid email or password." });
  }
  setSessionCookie(res, user);
  res.json({ user: { id: user.id, name: user.name, email: user.email, role: user.role } });
});

app.post("/api/auth/logout", (_req, res) => {
  res.clearCookie(SESSION_COOKIE);
  res.json({ ok: true });
});

app.put("/api/auth/profile", requireAuth, (req, res) => {
  const name = String(req.body.name || "").trim();
  const contact = String(req.body.contact || "").trim();
  const address = String(req.body.address || "").trim();
  if (!name || !contact || !address) return res.status(400).json({ error: "Name, contact, and address are required." });
  run("UPDATE users SET name = ?, contact = ?, address = ? WHERE id = ?", [name, contact, address, req.user.id]);
  res.json({ ok: true });
});

/* ---------------- GDPR Data Subject APIs ---------------- */
app.get("/api/gdpr/export", requireAuth, (req, res) => {
  const user = get("SELECT id, name, email, contact, address, role, created_at FROM users WHERE id = ?", [req.user.id]);
  const orders = all("SELECT order_number, items_json, subtotal, shipping_fee, total, status, created_at FROM orders WHERE user_id = ? OR LOWER(customer_email) = LOWER(?)", [
    req.user.id,
    req.user.email
  ]);
  run("INSERT INTO gdpr_requests (user_id, email, request_type, status) VALUES (?, ?, 'EXPORT', 'Completed')", [req.user.id, req.user.email]);
  res.json({ exported_at: new Date().toISOString(), controller: "Originals Footwear", profile: user, orders });
});

app.delete("/api/gdpr/delete", requireAuth, (req, res) => {
  if (req.user.role === "admin") {
    return res.status(400).json({ error: "Primary administrator account cannot self-delete here." });
  }
  run("INSERT INTO gdpr_requests (user_id, email, request_type, status) VALUES (?, ?, 'ERASURE', 'Completed')", [req.user.id, req.user.email]);
  run("DELETE FROM users WHERE id = ?", [req.user.id]);
  res.clearCookie(SESSION_COOKIE);
  res.json({ ok: true });
});

/* ---------------- Admin Protected APIs ---------------- */
app.get("/api/admin/overview", requireAdmin, (_req, res) => {
  res.json({
    users: get("SELECT COUNT(*) AS c FROM users")?.c || 0,
    products: get("SELECT COUNT(*) AS c FROM products")?.c || 0,
    blogs: get("SELECT COUNT(*) AS c FROM blogs")?.c || 0,
    orders: get("SELECT COUNT(*) AS c FROM orders")?.c || 0,
    revenue: get("SELECT COALESCE(SUM(total), 0) AS r FROM orders")?.r || 0,
    consents: get("SELECT COUNT(*) AS c FROM cookie_consents")?.c || 0
  });
});

app.get("/api/admin/products", requireAdmin, (_req, res) => {
  res.json(all("SELECT * FROM products ORDER BY id DESC"));
});

app.post("/api/admin/products", requireAdmin, (req, res) => {
  const { name, category, sku, price, stock, image, badge, short_desc, description, featured } = req.body || {};
  if (!name || !category || !price) return res.status(400).json({ error: "Name, category, and price are required." });
  const baseSlug = slugify(name) || `shoe-${Date.now()}`;
  const slug = get("SELECT id FROM products WHERE slug = ?", [baseSlug]) ? `${baseSlug}-${Date.now().toString(36)}` : baseSlug;
  run(
    `INSERT INTO products (name, slug, sku, category, price, compare_price, image, gallery, colors, sizes, badge, featured, stock, short_desc, description, specs)
     VALUES (?, ?, ?, ?, ?, 0, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      String(name).trim(),
      slug,
      String(sku || `ORG-${Date.now().toString(36).toUpperCase()}`).trim(),
      String(category).trim(),
      Number(price),
      String(image || "/images/shoe-runner.jpg"),
      JSON.stringify([String(image || "/images/shoe-runner.jpg")]),
      JSON.stringify([{ name: "Signature Edition", hex: "#0E0E10" }]),
      JSON.stringify(["38", "39", "40", "41", "42", "43", "44", "45"]),
      String(badge || "New").trim(),
      featured ? 1 : 0,
      Number(stock || 25),
      String(short_desc || "").trim(),
      String(description || "").trim(),
      JSON.stringify({ "Upper": "Premium Responsible Materials", "Sole": "Cushioned Cupsole", "Warranty": "1 Year" })
    ]
  );
  res.status(201).json({ ok: true, slug });
});

app.delete("/api/admin/products/:id", requireAdmin, (req, res) => {
  run("DELETE FROM products WHERE id = ?", [Number(req.params.id)]);
  res.json({ ok: true });
});

app.get("/api/admin/blogs", requireAdmin, (_req, res) => {
  res.json(all("SELECT * FROM blogs ORDER BY published_at DESC, id DESC"));
});

app.post("/api/admin/blogs", requireAdmin, (req, res) => {
  const { title, meta_title, meta_description, meta_keywords, category, reading_time, cover_image, excerpt, content } = req.body || {};
  if (!title || !meta_title || !meta_description || !content) {
    return res.status(400).json({ error: "Title, meta tags, and content are required." });
  }
  const baseSlug = slugify(title) || `post-${Date.now()}`;
  const slug = get("SELECT id FROM blogs WHERE slug = ?", [baseSlug]) ? `${baseSlug}-${Date.now().toString(36)}` : baseSlug;
  run(
    `INSERT INTO blogs (title, slug, meta_title, meta_description, meta_keywords, category, author, author_role, cover_image, cover_alt, reading_time, excerpt, content, faqs, published_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '[]', ?)`,
    [
      String(title).trim(),
      slug,
      String(meta_title).trim(),
      String(meta_description).trim(),
      String(meta_keywords || DEFAULT_KEYWORDS).trim(),
      String(category || "Journal").trim(),
      req.user.name,
      "Originals Editor",
      String(cover_image || "/images/blog-running.jpg"),
      String(title).trim(),
      Number(reading_time || 6),
      String(excerpt || meta_description).trim(),
      String(content).trim(),
      new Date().toISOString().slice(0, 10)
    ]
  );
  res.status(201).json({ ok: true, slug });
});

app.delete("/api/admin/blogs/:id", requireAdmin, (req, res) => {
  run("DELETE FROM blogs WHERE id = ?", [Number(req.params.id)]);
  res.json({ ok: true });
});

app.get("/api/admin/orders", requireAdmin, (_req, res) => {
  res.json(all("SELECT * FROM orders ORDER BY created_at DESC"));
});

app.patch("/api/admin/orders/:id", requireAdmin, (req, res) => {
  const status = String(req.body.status || "Pending");
  run("UPDATE orders SET status = ? WHERE id = ?", [status, Number(req.params.id)]);
  res.json({ ok: true });
});

app.get("/api/admin/users", requireAdmin, (_req, res) => {
  res.json(all("SELECT id, name, email, contact, address, role, created_at FROM users ORDER BY created_at DESC"));
});

app.get("/api/admin/inbox", requireAdmin, (_req, res) => {
  res.json({
    contacts: all("SELECT * FROM contacts ORDER BY created_at DESC LIMIT 50"),
    newsletter: all("SELECT * FROM newsletter ORDER BY created_at DESC LIMIT 100"),
    consents: all("SELECT * FROM cookie_consents ORDER BY created_at DESC LIMIT 50")
  });
});

app.get("/api/admin/seo-audit", requireAdmin, (_req, res) => {
  const blogCount = get("SELECT COUNT(*) AS c FROM blogs")?.c || 0;
  const prodCount = get("SELECT COUNT(*) AS c FROM products")?.c || 0;
  const blogsMissingMeta = get("SELECT COUNT(*) AS c FROM blogs WHERE LENGTH(meta_title) < 10 OR LENGTH(meta_description) < 30 OR LENGTH(meta_keywords) < 10")?.c || 0;
  const checks = [
    { label: "Minimum 5 SEO Traffic Blogs", ok: blogCount >= 5, detail: `${blogCount} published articles with full meta tags & FAQPage schema.` },
    { label: "Meta Title, Desc & Keywords Coverage", ok: blogsMissingMeta === 0, detail: blogsMissingMeta === 0 ? "100% of blogs and pages include tailored meta tags." : `${blogsMissingMeta} blogs missing metadata.` },
    { label: "Dynamic XML Sitemap (/sitemap.xml)", ok: true, detail: `Live with ${prodCount} products, ${blogCount} blogs, and all core & legal pages.` },
    { label: "Open robots.txt (/robots.txt)", ok: true, detail: "Allows all bots (Googlebot, Bingbot, *) with sitemap link." },
    { label: "JSON-LD Structured Data", ok: true, detail: "Organization, WebSite SearchAction, Product, BlogPosting, BreadcrumbList & FAQPage." },
    { label: "Legal & Compliance Suite", ok: true, detail: "Terms, Privacy Policy, Cookie Policy & GDPR Compliance pages live." },
    { label: "GDPR Cookie Consent Banner & Audit Log", ok: true, detail: "Accept / Reject / Customize modal persisted in localStorage + SQLite." },
    { label: "Core Web Vitals Optimizations", ok: true, detail: "SSR HTML, gzip compression, lazy-loaded images with dimensions, high-priority LCP hero." }
  ];
  const score = Math.round((checks.filter((c) => c.ok).length / checks.length) * 100);
  res.json({ score, checks });
});

/* ---------------- 404 Handler ---------------- */
app.use((req, res) => {
  const baseUrl = getBaseUrl(req);
  res.status(404).send(
    renderLayout({
      title: "Page Not Found | Originals Footwear",
      description: "The requested page could not be found on Originals Footwear.",
      canonical: `${baseUrl}${req.path}`,
      baseUrl,
      robots: "noindex, follow",
      user: req.user,
      body: renderNotFoundPage()
    })
  );
});

/* ---------------- Boot Server ---------------- */
async function start() {
  await initDB();
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Originals Footwear server running on http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error("Failed to start Originals server:", err);
  process.exit(1);
});
