const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const initSqlJs = require("sql.js");
const { BLOG_POSTS } = require("./content/blogs");

const DB_PATH = process.env.DB_PATH
  ? path.resolve(process.env.DB_PATH)
  : path.join(__dirname, "..", "data", "originals.db");

let db = null;
let SQL = null;

function hashSHA1(password) {
  return crypto.createHash("sha1").update(String(password)).digest("hex");
}

function slugify(text) {
  return String(text || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function persist() {
  if (!db) return;
  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  const data = db.export();
  fs.writeFileSync(DB_PATH, Buffer.from(data));
}

function all(sql, params = []) {
  const stmt = db.prepare(sql);
  try {
    stmt.bind(params);
    const rows = [];
    while (stmt.step()) {
      rows.push(stmt.getAsObject());
    }
    return rows;
  } finally {
    stmt.free();
  }
}

function get(sql, params = []) {
  const rows = all(sql, params);
  return rows.length ? rows[0] : null;
}

function run(sql, params = []) {
  db.run(sql, params);
  const lastRow = get("SELECT last_insert_rowid() AS id, changes() AS changes");
  persist();
  return { lastInsertRowid: lastRow ? lastRow.id : 0, changes: lastRow ? lastRow.changes : 0 };
}

const SEED_PRODUCTS = [
  {
    name: "Originals Flagship 01",
    slug: "originals-flagship-01",
    sku: "ORG-FLG-001",
    category: "Running",
    price: 165,
    compare_price: 195,
    image: "/images/hero-sneaker.jpg",
    gallery: JSON.stringify(["/images/hero-sneaker.jpg", "/images/shoe-runner.jpg", "/images/brand-craft.jpg"]),
    colors: JSON.stringify([
      { name: "Bone / Vermilion", hex: "#E03A2F" },
      { name: "Obsidian / Bone", hex: "#171719" },
      { name: "Alabaster Mist", hex: "#E9E4D9" }
    ]),
    sizes: JSON.stringify(["38", "39", "40", "41", "42", "43", "44", "45"]),
    badge: "Flagship",
    featured: 1,
    stock: 42,
    rating: 4.9,
    review_count: 148,
    short_desc: "Architectural bone-white leather, breathable black mesh, and sculpted vermilion heel energy return.",
    description: "Engineered as the centerpiece of our 2026 collection, the Originals Flagship 01 blends heritage runner geometry with next-generation responsive cushioning. Layered full-grain leather overlays lock down the midfoot over an ultra-breathable engineered mesh core, resting on a dual-density sculptural midsole tuned for city miles and everyday elevation.",
    specs: JSON.stringify({
      "Upper": "LWG Full-Grain Leather & Engineered Mesh",
      "Midsole": "Dual-Density Nitrogen EVA",
      "Outsole": "High-Abrasion Carbon Rubber",
      "Heel Drop": "9 mm",
      "Weight": "284 g (EU 42)"
    })
  },
  {
    name: "Aero Pulse Knit Runner",
    slug: "aero-pulse-knit-runner",
    sku: "ORG-RUN-002",
    category: "Running",
    price: 138,
    compare_price: 160,
    image: "/images/shoe-runner.jpg",
    gallery: JSON.stringify(["/images/shoe-runner.jpg", "/images/blog-running.jpg"]),
    colors: JSON.stringify([
      { name: "Chalk / Signal Red", hex: "#E9E7E1" },
      { name: "Slate Fog", hex: "#6B7280" }
    ]),
    sizes: JSON.stringify(["38", "39", "40", "41", "42", "43", "44", "45"]),
    badge: "Bestseller",
    featured: 1,
    stock: 58,
    rating: 4.8,
    review_count: 214,
    short_desc: "Featherlight recycled knit daily trainer engineered for effortless 10K comfort and all-day bounce.",
    description: "Designed for runners and walkers who crave breathable, seamless comfort. The Aero Pulse pairs a 100% recycled open-weave knit upper with a plush rocker midsole and vermilion heel stabilizer clip—delivering cloud-soft landings without heavy bulk.",
    specs: JSON.stringify({
      "Upper": "100% Recycled PET Engineered Knit",
      "Midsole": "Bio-Based EVA Rocker Foam",
      "Outsole": "Flex-Groove Rubber",
      "Heel Drop": "8 mm",
      "Weight": "256 g (EU 42)"
    })
  },
  {
    name: "Apex Low Gum Leather",
    slug: "apex-low-gum-leather",
    sku: "ORG-CLS-003",
    category: "Classics",
    price: 145,
    compare_price: 0,
    image: "/images/shoe-leather.jpg",
    gallery: JSON.stringify(["/images/shoe-leather.jpg", "/images/blog-care.jpg"]),
    colors: JSON.stringify([
      { name: "White / Honey Gum", hex: "#B5814C" },
      { name: "Obsidian Heel", hex: "#141416" }
    ]),
    sizes: JSON.stringify(["38", "39", "40", "41", "42", "43", "44", "45"]),
    badge: "Icon",
    featured: 1,
    stock: 36,
    rating: 4.9,
    review_count: 309,
    short_desc: "Timeless minimalist white leather sneaker anchored by a stitched natural honey gum cupsole.",
    description: "No loud branding, no shortcuts—just immaculate proportion. Crafted from supple pebbled full-grain calfskin, lined in breathable soft leather, and finished with a sidewall-stitched natural honey gum sole and removable antimicrobial cork footbed.",
    specs: JSON.stringify({
      "Upper": "Full-Grain LWG White Leather",
      "Lining": "Chrome-Free Leather + Textile",
      "Footbed": "Natural Cork & Memory Latex",
      "Sole": "Stitched Natural Honey Gum",
      "Weight": "340 g (EU 42)"
    })
  },
  {
    name: "Velocity Carbon Pro",
    slug: "velocity-carbon-pro",
    sku: "ORG-LIM-004",
    category: "Limited",
    price: 215,
    compare_price: 245,
    image: "/images/shoe-sprint.jpg",
    gallery: JSON.stringify(["/images/shoe-sprint.jpg", "/images/blog-running.jpg"]),
    colors: JSON.stringify([
      { name: "Obsidian / Vermilion", hex: "#E03A2F" },
      { name: "Stealth Carbon", hex: "#111113" }
    ]),
    sizes: JSON.stringify(["39", "40", "41", "42", "43", "44"]),
    badge: "Limited Drop",
    featured: 1,
    stock: 19,
    rating: 5.0,
    review_count: 87,
    short_desc: "Full-length carbon-fiber racing sneaker tuned for marathon PRs and explosive toe-off speed.",
    description: "Built for race day. Velocity Carbon Pro suspends a spooned aerospace-grade carbon fiber plate between twin layers of ultralight PEBA super-foam, wrapped in an aerodynamic obsidian-to-vermilion monofilament knit upper.",
    specs: JSON.stringify({
      "Plate": "Full-Length Carbon Fiber",
      "Foam": "Dual-Layer PEBA Super Foam",
      "Upper": "Gradient Monofilament Knit",
      "Heel Drop": "8 mm (39/31 stack)",
      "Weight": "198 g (EU 42)"
    })
  },
  {
    name: "Monarch Retro High-Top",
    slug: "monarch-retro-hightop",
    sku: "ORG-HGT-005",
    category: "High-Tops",
    price: 158,
    compare_price: 180,
    image: "/images/shoe-hightop.jpg",
    gallery: JSON.stringify(["/images/shoe-hightop.jpg", "/images/blog-streetwear.jpg"]),
    colors: JSON.stringify([
      { name: "Black / Cream / Red", hex: "#161618" },
      { name: "Warm Suede Edition", hex: "#D5CCC0" }
    ]),
    sizes: JSON.stringify(["38", "39", "40", "41", "42", "43", "44", "45"]),
    badge: "New",
    featured: 1,
    stock: 27,
    rating: 4.8,
    review_count: 132,
    short_desc: "1980s court silhouette reimagined in tumbled obsidian leather, cream suede, and signal red collar.",
    description: "An unmistakable street icon rebuilt with modern comfort. Featuring a padded ankle collar, perforated breathable toe box, plush cream suede mudguards, and a lightly aged vintage off-white cupsole.",
    specs: JSON.stringify({
      "Upper": "Tumbled Leather & Italian Suede",
      "Collar": "High-Density Padded Foam",
      "Midsole": "Vintage Off-White Cupsole",
      "Laces": "Heavyweight Waxed Cotton",
      "Weight": "415 g (EU 42)"
    })
  },
  {
    name: "Nomad Dune Runner",
    slug: "nomad-dune-runner",
    sku: "ORG-LFS-006",
    category: "Lifestyle",
    price: 142,
    compare_price: 0,
    image: "/images/shoe-lifestyle.jpg",
    gallery: JSON.stringify(["/images/shoe-lifestyle.jpg", "/images/blog-streetwear.jpg"]),
    colors: JSON.stringify([
      { name: "Sand / Taupe", hex: "#C8B8A2" },
      { name: "Warm Stone", hex: "#9E9589" }
    ]),
    sizes: JSON.stringify(["38", "39", "40", "41", "42", "43", "44", "45"]),
    badge: "Trending",
    featured: 1,
    stock: 51,
    rating: 4.7,
    review_count: 176,
    short_desc: "Sculptural sand suede lifestyle sneaker engineered with layered volume for modern wide-leg styling.",
    description: "Where brutalist architecture meets sofa-level comfort. The Nomad Dune combines breathable cream mesh, velvety sand and taupe suede overlays, and a multi-tiered impact midsole designed for long gallery days and city travel.",
    specs: JSON.stringify({
      "Upper": "Sand Suede & Open Air Mesh",
      "Midsole": "Layered Dual-Density EVA",
      "Pull Tab": "Woven Heel Webbing",
      "Fit": "True to Size / Relaxed Toe Box",
      "Weight": "328 g (EU 42)"
    })
  },
  {
    name: "Ridge Terra Trail X",
    slug: "ridge-terra-trail-x",
    sku: "ORG-TRL-007",
    category: "Trail",
    price: 154,
    compare_price: 175,
    image: "/images/shoe-trail.jpg",
    gallery: JSON.stringify(["/images/shoe-trail.jpg", "/images/blog-eco.jpg"]),
    colors: JSON.stringify([
      { name: "Slate / Olive / Rust", hex: "#505447" },
      { name: "Charcoal Ridge", hex: "#2E3033" }
    ]),
    sizes: JSON.stringify(["39", "40", "41", "42", "43", "44", "45"]),
    badge: "All-Weather",
    featured: 0,
    stock: 33,
    rating: 4.8,
    review_count: 95,
    short_desc: "All-terrain trail runner with 4 mm grippy lugs, ripstop olive mesh, and rock-plate protection.",
    description: "Built to leap from rainy city commutes to steep gravel ridges. Reinforced toe bumpers, water-repellent ripstop paneling, speckled recycled rubber midsole, and aggressive directional lugs deliver locked-in confidence on unpredictable ground.",
    specs: JSON.stringify({
      "Upper": "Hydro-Shield Ripstop & TPU",
      "Outsole": "4 mm Multi-Directional Trail Rubber",
      "Protection": "Forefoot Rock Shield",
      "Heel Drop": "6 mm",
      "Weight": "312 g (EU 42)"
    })
  },
  {
    name: "Heritage Court '84",
    slug: "heritage-court-green",
    sku: "ORG-CLS-008",
    category: "Classics",
    price: 129,
    compare_price: 0,
    image: "/images/shoe-court.jpg",
    gallery: JSON.stringify(["/images/shoe-court.jpg", "/images/blog-eco.jpg"]),
    colors: JSON.stringify([
      { name: "Ivory / Forest Green", hex: "#1D4034" },
      { name: "Triple Ivory", hex: "#EFECE4" }
    ]),
    sizes: JSON.stringify(["38", "39", "40", "41", "42", "43", "44", "45"]),
    badge: "Eco Craft",
    featured: 1,
    stock: 64,
    rating: 4.9,
    review_count: 263,
    short_desc: "Refined retro tennis court low-top accented with forest green suede heel tab and breathable perforations.",
    description: "Clean, effortless, and endlessly versatile. Heritage Court '84 pairs buttery off-white leather with minimalist perforated detailing, a lush forest green suede heel counter, and our signature stitched off-white rubber cupsole.",
    specs: JSON.stringify({
      "Upper": "Soft Off-White Leather",
      "Accent": "Forest Green Suede Tab",
      "Insole": "Natural Cork Footbed",
      "Sole": "Low-Profile Stitched Cupsole",
      "Weight": "318 g (EU 42)"
    })
  }
];

async function initDB() {
  if (db) return db;
  SQL = await initSqlJs();

  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  if (fs.existsSync(DB_PATH)) {
    const fileBuffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(fileBuffer);
  } else {
    db = new SQL.Database();
  }

  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      contact TEXT NOT NULL,
      address TEXT NOT NULL,
      password TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'user',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      sku TEXT NOT NULL,
      category TEXT NOT NULL,
      price REAL NOT NULL,
      compare_price REAL DEFAULT 0,
      image TEXT NOT NULL,
      gallery TEXT DEFAULT '[]',
      colors TEXT DEFAULT '[]',
      sizes TEXT DEFAULT '[]',
      badge TEXT DEFAULT '',
      featured INTEGER DEFAULT 0,
      stock INTEGER DEFAULT 25,
      rating REAL DEFAULT 4.8,
      review_count INTEGER DEFAULT 0,
      short_desc TEXT DEFAULT '',
      description TEXT DEFAULT '',
      specs TEXT DEFAULT '{}',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS blogs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      meta_title TEXT NOT NULL,
      meta_description TEXT NOT NULL,
      meta_keywords TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'Journal',
      author TEXT NOT NULL DEFAULT 'Originals Editorial',
      author_role TEXT NOT NULL DEFAULT 'Footwear Editor',
      cover_image TEXT NOT NULL,
      cover_alt TEXT NOT NULL,
      reading_time INTEGER DEFAULT 6,
      excerpt TEXT NOT NULL,
      content TEXT NOT NULL,
      faqs TEXT DEFAULT '[]',
      published_at TEXT NOT NULL,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_number TEXT UNIQUE NOT NULL,
      user_id INTEGER,
      customer_name TEXT NOT NULL,
      customer_email TEXT NOT NULL,
      customer_contact TEXT NOT NULL,
      shipping_address TEXT NOT NULL,
      items_json TEXT NOT NULL,
      subtotal REAL NOT NULL,
      shipping_fee REAL NOT NULL DEFAULT 0,
      total REAL NOT NULL,
      status TEXT NOT NULL DEFAULT 'Pending',
      payment_method TEXT NOT NULL DEFAULT 'Cash on Delivery / Demo Card',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS contacts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      subject TEXT NOT NULL,
      message TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS newsletter (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS cookie_consents (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      consent_id TEXT NOT NULL,
      essential INTEGER NOT NULL DEFAULT 1,
      functional INTEGER NOT NULL DEFAULT 0,
      analytics INTEGER NOT NULL DEFAULT 0,
      marketing INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id INTEGER NOT NULL,
      author TEXT NOT NULL,
      rating INTEGER NOT NULL,
      comment TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS gdpr_requests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      email TEXT NOT NULL,
      request_type TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Completed',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  // Seed default Admin account (explicit credentials requested, hashed with SHA-1)
  const adminEmail = "sukhrajsinghbhatia.cse24@sbjit.edu.in";
  const existingAdmin = get("SELECT id FROM users WHERE LOWER(email) = LOWER(?)", [adminEmail]);
  if (!existingAdmin) {
    db.run(
      `INSERT INTO users (name, email, contact, address, password, role)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        "Sukhraj Singh Bhatia",
        adminEmail,
        "+91 98765 43210",
        "Originals HQ, Nagpur, Maharashtra, India",
        hashSHA1("sukhraj@123"),
        "admin"
      ]
    );
  }

  // Seed products if empty
  const prodCount = get("SELECT COUNT(*) AS count FROM products");
  if (!prodCount || prodCount.count === 0) {
    for (const p of SEED_PRODUCTS) {
      db.run(
        `INSERT INTO products (name, slug, sku, category, price, compare_price, image, gallery, colors, sizes, badge, featured, stock, rating, review_count, short_desc, description, specs)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          p.name, p.slug, p.sku, p.category, p.price, p.compare_price, p.image,
          p.gallery, p.colors, p.sizes, p.badge, p.featured, p.stock, p.rating,
          p.review_count, p.short_desc, p.description, p.specs
        ]
      );
    }

    // Seed sample product reviews
    const sampleReviews = [
      { slug: "originals-flagship-01", author: "Riya Sharma", rating: 5, comment: "The cushioning feels unreal straight out of the box. Wore them for 14,000 steps on day one with zero blisters." },
      { slug: "originals-flagship-01", author: "Vikram Joshi", rating: 5, comment: "That vermilion heel silhouette turns heads everywhere. Easily the sharpest pair in my rotation." },
      { slug: "apex-low-gum-leather", author: "Siddharth Rao", rating: 5, comment: "Full-grain leather creases gracefully and the honey gum sole stays super clean. Worth every penny." },
      { slug: "velocity-carbon-pro", author: "Neha Patel", rating: 5, comment: "Knocked 4 minutes off my half-marathon PB. Snappy rocker feel without feeling unstable." },
      { slug: "heritage-court-green", author: "Arjun Mehta", rating: 5, comment: "Pairs with tailored trousers and denim equally well. Forest green suede tab is such a refined detail." }
    ];
    for (const r of sampleReviews) {
      const prod = get("SELECT id FROM products WHERE slug = ?", [r.slug]);
      if (prod) {
        db.run(
          `INSERT INTO reviews (product_id, author, rating, comment) VALUES (?, ?, ?, ?)`,
          [prod.id, r.author, r.rating, r.comment]
        );
      }
    }
  }

  // Seed SEO blog posts if empty
  const blogCount = get("SELECT COUNT(*) AS count FROM blogs");
  if (!blogCount || blogCount.count === 0) {
    for (const b of BLOG_POSTS) {
      db.run(
        `INSERT INTO blogs (title, slug, meta_title, meta_description, meta_keywords, category, author, author_role, cover_image, cover_alt, reading_time, excerpt, content, faqs, published_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          b.title, b.slug, b.meta_title, b.meta_description, b.meta_keywords,
          b.category, b.author, b.author_role, b.cover_image, b.cover_alt,
          b.reading_time, b.excerpt, b.content, JSON.stringify(b.faqs || []), b.published_at
        ]
      );
    }
  }

  // Seed 2 sample newsletter entries if empty
  const newsCount = get("SELECT COUNT(*) AS count FROM newsletter");
  if (!newsCount || newsCount.count === 0) {
    db.run(`INSERT OR IGNORE INTO newsletter (email) VALUES (?)`, ["community@originalsfootwear.com"]);
  }

  persist();
  return db;
}

module.exports = {
  initDB,
  all,
  get,
  run,
  persist,
  hashSHA1,
  slugify,
  DB_PATH
};
