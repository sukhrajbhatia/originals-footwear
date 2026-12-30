const { escapeHtml, DEFAULT_KEYWORDS, buildOrganizationSchema, buildWebsiteSchema } = require("./seo");

function renderLayout({
  title,
  description,
  keywords = DEFAULT_KEYWORDS,
  canonical,
  baseUrl,
  ogImage = "/images/hero-sneaker.jpg",
  ogType = "website",
  robots = "index, follow, max-image-preview:large, max-snippet:-1",
  schemas = [],
  activeNav = "",
  user = null,
  body = "",
  extraScripts = ""
}) {
  const fullOgImage = ogImage.startsWith("http") ? ogImage : `${baseUrl}${ogImage}`;
  const allSchemas = [
    buildOrganizationSchema(baseUrl),
    buildWebsiteSchema(baseUrl),
    ...schemas.filter(Boolean)
  ];

  const googleVerify = process.env.GOOGLE_SITE_VERIFICATION
    ? `<meta name="google-site-verification" content="${escapeHtml(process.env.GOOGLE_SITE_VERIFICATION)}" />`
    : `<!-- Set GOOGLE_SITE_VERIFICATION env var for Google Search Console -->`;
  const bingVerify = process.env.BING_SITE_VERIFICATION
    ? `<meta name="msvalidate.01" content="${escapeHtml(process.env.BING_SITE_VERIFICATION)}" />`
    : `<!-- Set BING_SITE_VERIFICATION env var for Bing Webmaster Tools -->`;

  const navLink = (href, label, key) => {
    const isActive = activeNav === key;
    return `<a href="${href}" class="relative px-3 py-2 text-sm font-semibold transition ${
      isActive ? "text-accent" : "text-ink/80 hover:text-ink"
    }">${label}${
      isActive
        ? `<span class="absolute bottom-0.5 left-3 right-3 h-0.5 rounded-full bg-accent"></span>`
        : ""
    }</a>`;
  };

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}" />
  <meta name="keywords" content="${escapeHtml(keywords)}" />
  <meta name="author" content="Originals Footwear" />
  <meta name="robots" content="${escapeHtml(robots)}" />
  <meta name="theme-color" content="#0E0E10" />
  <link rel="canonical" href="${escapeHtml(canonical)}" />
  ${googleVerify}
  ${bingVerify}

  <!-- Open Graph / Social SEO -->
  <meta property="og:site_name" content="Originals Footwear" />
  <meta property="og:type" content="${escapeHtml(ogType)}" />
  <meta property="og:title" content="${escapeHtml(title)}" />
  <meta property="og:description" content="${escapeHtml(description)}" />
  <meta property="og:url" content="${escapeHtml(canonical)}" />
  <meta property="og:image" content="${escapeHtml(fullOgImage)}" />
  <meta property="og:locale" content="en_US" />

  <!-- Twitter Cards -->
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${escapeHtml(title)}" />
  <meta name="twitter:description" content="${escapeHtml(description)}" />
  <meta name="twitter:image" content="${escapeHtml(fullOgImage)}" />

  <!-- Favicon & PWA Manifest -->
  <link rel="icon" type="image/svg+xml" href="/images/favicon.svg" />
  <link rel="apple-touch-icon" href="/images/favicon.svg" />
  <link rel="manifest" href="/manifest.webmanifest" />

  <!-- Typography -->
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Archivo:wght@600;700;800;900&family=JetBrains+Mono:wght@500;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />

  <!-- Tailwind Built Stylesheet -->
  <link rel="stylesheet" href="/css/styles.css" />

  <!-- Structured Data (JSON-LD) -->
  ${allSchemas
    .map(
      (s) =>
        `<script type="application/ld+json">${JSON.stringify(s).replace(/</g, "\\u003c")}</script>`
    )
    .join("\n  ")}
</head>
<body class="bg-canvas text-ink antialiased selection:bg-accent selection:text-canvas">
  <a href="#main-content" class="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-canvas">
    Skip to main content
  </a>
  <div id="scroll-progress" aria-hidden="true"></div>

  <!-- Announcement Strip -->
  <div class="bg-ink py-2 text-center text-[11px] font-semibold tracking-wider text-canvas/90 uppercase">
    Free worldwide shipping on orders over $120 <span class="mx-2 text-accent">•</span> 30-day wear guarantee <span class="mx-2 text-accent">•</span> <a href="/shop?category=Limited" class="underline decoration-accent underline-offset-2 hover:text-white">Velocity Carbon Pro — Limited Drop Live</a>
  </div>

  <!-- Sticky Navigation Header -->
  <header id="site-header" class="site-header sticky top-0 z-50 border-b border-transparent bg-canvas/70">
    <div class="mx-auto flex h-18 max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
      <a href="/" class="flex items-center gap-2 focus:outline-none" aria-label="Originals Home">
        <img src="/images/logo.svg" alt="Originals Footwear logo" width="166" height="36" class="h-9 w-auto" />
      </a>

      <nav class="hidden items-center gap-1 md:flex" aria-label="Primary navigation">
        ${navLink("/", "Home", "home")}
        ${navLink("/shop", "Shop", "shop")}
        ${navLink("/blog", "Journal", "blog")}
        ${navLink("/about", "Heritage", "about")}
        ${navLink("/contact", "Contact", "contact")}
        ${user && user.role === "admin" ? navLink("/admin", "Admin", "admin") : ""}
      </nav>

      <div class="flex items-center gap-2 sm:gap-3">
        <button
          type="button"
          id="open-search-btn"
          aria-label="Search shoes and articles"
          class="flex h-10 w-10 items-center justify-center rounded-full border border-stone/80 bg-white/80 text-ink transition hover:border-ink hover:bg-ink hover:text-canvas"
        >
          <svg class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path stroke-linecap="round" d="m20 20-3.5-3.5"/></svg>
        </button>

        ${
          user
            ? `<a href="${user.role === "admin" ? "/admin" : "/profile"}" aria-label="Account profile" class="hidden h-10 items-center gap-2 rounded-full border border-stone/80 bg-white/90 px-3.5 text-xs font-bold text-ink transition hover:border-ink hover:bg-ink hover:text-canvas sm:inline-flex">
                <span class="flex h-6 w-6 items-center justify-center rounded-full bg-accent text-[11px] font-black text-white">${escapeHtml((user.name || "U")[0].toUpperCase())}</span>
                <span class="max-w-[100px] truncate">${escapeHtml(user.name.split(" ")[0])}</span>
               </a>`
            : `<a href="/login" aria-label="Sign in" class="hidden h-10 items-center gap-1.5 rounded-full border border-stone/80 bg-white/90 px-4 text-xs font-bold text-ink transition hover:border-ink hover:bg-ink hover:text-canvas sm:inline-flex">
                <svg class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M20 21a8 8 0 1 0-16 0M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z"/></svg>
                <span>Sign In</span>
               </a>`
        }

        <button
          type="button"
          id="open-cart-btn"
          aria-label="Open shopping bag"
          class="relative flex h-10 items-center gap-2 rounded-full bg-ink px-4 text-xs font-bold text-canvas transition hover:bg-accent"
        >
          <svg class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4ZM3 6h18M16 10a4 4 0 0 1-8 0"/></svg>
          <span class="hidden sm:inline">Bag</span>
          <span id="cart-count-badge" class="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-accent px-1.5 font-mono text-[11px] font-bold text-white">0</span>
        </button>

        <button
          type="button"
          id="mobile-menu-btn"
          aria-label="Toggle menu"
          class="flex h-10 w-10 items-center justify-center rounded-full border border-stone bg-white text-ink md:hidden"
        >
          <svg class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" d="M4 7h16M4 12h16M4 17h16"/></svg>
        </button>
      </div>
    </div>

    <!-- Mobile Nav Drawer -->
    <div id="mobile-menu" class="hidden border-t border-stone bg-canvas px-4 pb-5 pt-3 md:hidden">
      <nav class="flex flex-col gap-1" aria-label="Mobile navigation">
        <a href="/" class="rounded-xl px-4 py-2.5 text-sm font-semibold hover:bg-surface">Home</a>
        <a href="/shop" class="rounded-xl px-4 py-2.5 text-sm font-semibold hover:bg-surface">Shop All Shoes</a>
        <a href="/blog" class="rounded-xl px-4 py-2.5 text-sm font-semibold hover:bg-surface">Journal &amp; Guides</a>
        <a href="/about" class="rounded-xl px-4 py-2.5 text-sm font-semibold hover:bg-surface">Heritage</a>
        <a href="/contact" class="rounded-xl px-4 py-2.5 text-sm font-semibold hover:bg-surface">Contact</a>
        ${
          user
            ? `<a href="${user.role === "admin" ? "/admin" : "/profile"}" class="rounded-xl bg-surface px-4 py-2.5 text-sm font-bold text-ink">${user.role === "admin" ? "Admin Dashboard" : "My Account"}</a>`
            : `<div class="mt-2 flex gap-2">
                <a href="/login" class="flex-1 rounded-full border border-ink py-2.5 text-center text-xs font-bold uppercase tracking-wider">Sign In</a>
                <a href="/register" class="flex-1 rounded-full bg-ink py-2.5 text-center text-xs font-bold uppercase tracking-wider text-canvas">Join</a>
               </div>`
        }
      </nav>
    </div>
  </header>

  <!-- Main Content -->
  <main id="main-content">${body}</main>

  <!-- Editorial Footer -->
  <footer class="mt-24 border-t border-stone bg-obsidian text-canvas">
    <div class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div class="grid gap-12 lg:grid-cols-12">
        <div class="lg:col-span-4">
          <a href="/" aria-label="Originals Footwear">
            <img src="/images/logo-light.svg" alt="Originals logo light" width="166" height="36" class="h-9 w-auto" />
          </a>
          <p class="mt-5 max-w-sm text-sm leading-relaxed text-canvas/65">
            Originals builds performance running trainers, minimalist full-grain leather classics, and sustainable lifestyle silhouettes crafted for everyday motion.
          </p>
          <form id="footer-newsletter-form" class="mt-6 flex max-w-sm items-center gap-2 rounded-full border border-white/15 bg-white/5 p-1.5 backdrop-blur">
            <label for="newsletter-email" class="sr-only">Email address</label>
            <input
              id="newsletter-email"
              type="email"
              required
              placeholder="Email for early drops..."
              class="w-full bg-transparent px-4 py-2 text-sm text-white placeholder:text-white/45 focus:outline-none"
            />
            <button type="submit" class="shrink-0 rounded-full bg-accent px-5 py-2 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-white hover:text-ink">
              Join
            </button>
          </form>
          <p id="newsletter-msg" class="mt-2 text-xs text-canvas/70"></p>
        </div>

        <div class="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-8">
          <div>
            <h3 class="font-display text-xs font-bold uppercase tracking-[0.18em] text-canvas/50">Shop</h3>
            <ul class="mt-4 space-y-2.5 text-sm text-canvas/80">
              <li><a href="/shop" class="transition hover:text-accent">All Footwear</a></li>
              <li><a href="/shop?category=Running" class="transition hover:text-accent">Running Shoes</a></li>
              <li><a href="/shop?category=Classics" class="transition hover:text-accent">Leather Classics</a></li>
              <li><a href="/shop?category=High-Tops" class="transition hover:text-accent">Retro High-Tops</a></li>
              <li><a href="/shop?category=Lifestyle" class="transition hover:text-accent">Lifestyle Suede</a></li>
              <li><a href="/shop?category=Trail" class="transition hover:text-accent">All-Terrain Trail</a></li>
            </ul>
          </div>

          <div>
            <h3 class="font-display text-xs font-bold uppercase tracking-[0.18em] text-canvas/50">Company &amp; Journal</h3>
            <ul class="mt-4 space-y-2.5 text-sm text-canvas/80">
              <li><a href="/about" class="transition hover:text-accent">Our Heritage</a></li>
              <li><a href="/blog" class="transition hover:text-accent">SEO Journal &amp; Guides</a></li>
              <li><a href="/blog/sneaker-sizing-guide-measure-feet-perfect-fit-online" class="transition hover:text-accent">Size Guide</a></li>
              <li><a href="/blog/how-to-clean-and-care-for-white-leather-and-suede-sneakers" class="transition hover:text-accent">Care Guide</a></li>
              <li><a href="/contact" class="transition hover:text-accent">Contact Us</a></li>
              <li><a href="/sitemap.xml" class="transition hover:text-accent">XML Sitemap</a></li>
            </ul>
          </div>

          <div class="col-span-2 sm:col-span-1">
            <h3 class="font-display text-xs font-bold uppercase tracking-[0.18em] text-canvas/50">Legal &amp; Privacy</h3>
            <ul class="mt-4 space-y-2.5 text-sm text-canvas/80">
              <li><a href="/terms" class="transition hover:text-accent">Terms &amp; Conditions</a></li>
              <li><a href="/privacy" class="transition hover:text-accent">Privacy Policy</a></li>
              <li><a href="/cookies" class="transition hover:text-accent">Cookie Policy</a></li>
              <li><a href="/gdpr" class="transition hover:text-accent">GDPR Compliance</a></li>
              <li><button type="button" data-open-cookie-modal class="text-left transition hover:text-accent">Cookie Settings</button></li>
              <li><a href="/robots.txt" class="transition hover:text-accent">robots.txt</a></li>
            </ul>
          </div>
        </div>
      </div>

      <div class="mt-14 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 text-xs text-canvas/50 sm:flex-row">
        <p>&copy; 2026 Originals Footwear. All rights reserved.</p>
        <div class="flex flex-wrap items-center gap-4">
          <span class="inline-flex items-center gap-1.5"><span class="h-2 w-2 rounded-full bg-emerald-400"></span> GDPR Ready</span>
          <span>Google &amp; Bing SEO Verified</span>
          <span>LWG Certified Materials</span>
        </div>
      </div>
    </div>
  </footer>

  <!-- Slide-Over Shopping Cart Drawer -->
  <div id="cart-drawer" class="drawer-backdrop fixed inset-0 z-[100] bg-ink/45 backdrop-blur-sm" aria-hidden="true">
    <aside class="drawer-panel ml-auto flex h-full w-full max-w-md flex-col bg-canvas shadow-2xl" role="dialog" aria-label="Shopping Bag">
      <div class="flex items-center justify-between border-b border-stone px-6 py-5">
        <h2 class="font-display text-lg font-extrabold text-ink">Your Bag <span id="drawer-cart-count" class="ml-1 font-mono text-sm font-medium text-muted">(0)</span></h2>
        <button type="button" id="close-cart-btn" aria-label="Close bag" class="flex h-9 w-9 items-center justify-center rounded-full border border-stone bg-white text-ink hover:bg-ink hover:text-canvas transition">✕</button>
      </div>
      <div id="cart-items-container" class="flex-1 overflow-y-auto px-6 py-5"></div>
      <div class="border-t border-stone bg-white px-6 py-5">
        <div class="mb-2 flex items-center justify-between text-xs text-muted">
          <span>Shipping</span>
          <span id="cart-shipping-label" class="font-mono font-semibold text-ink">Free</span>
        </div>
        <div class="mb-4 flex items-center justify-between">
          <span class="font-display text-base font-bold text-ink">Subtotal</span>
          <span id="cart-subtotal-value" class="font-mono text-lg font-bold text-ink">$0.00</span>
        </div>
        <a href="/checkout" id="cart-checkout-btn" class="btn-magnetic w-full rounded-full bg-ink px-6 py-3.5 text-center text-xs font-bold uppercase tracking-wider text-canvas">
          Proceed to Checkout →
        </a>
      </div>
    </aside>
  </div>

  <!-- Search Command Palette Modal -->
  <div id="search-modal" class="fixed inset-0 z-[110] hidden items-start justify-center bg-ink/55 px-4 pt-20 backdrop-blur-sm" role="dialog" aria-label="Search Originals">
    <div class="w-full max-w-xl overflow-hidden rounded-2xl border border-stone bg-canvas shadow-2xl">
      <form action="/shop" method="GET" class="flex items-center border-b border-stone bg-white px-4">
        <svg class="h-5 w-5 text-muted" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path stroke-linecap="round" d="m20 20-3.5-3.5"/></svg>
        <input id="global-search-input" name="q" type="search" autocomplete="off" placeholder="Search sneakers, running shoes, leather classics, guides..." class="w-full bg-transparent px-3.5 py-4 text-sm text-ink placeholder:text-muted focus:outline-none" />
        <button type="button" id="close-search-btn" class="rounded-lg bg-surface px-2.5 py-1 font-mono text-[11px] font-bold text-muted hover:text-ink">ESC</button>
      </form>
      <div id="search-results" class="max-h-96 overflow-y-auto p-3">
        <p class="px-3 py-2 text-xs font-semibold uppercase tracking-wider text-muted">Popular Searches</p>
        <div class="flex flex-wrap gap-2 px-3 pb-3">
          <a href="/shop?q=running" class="rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-ink border border-stone hover:border-accent hover:text-accent">Running Shoes</a>
          <a href="/shop?q=leather" class="rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-ink border border-stone hover:border-accent hover:text-accent">White Leather</a>
          <a href="/shop?q=carbon" class="rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-ink border border-stone hover:border-accent hover:text-accent">Carbon Pro</a>
          <a href="/shop?category=High-Tops" class="rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-ink border border-stone hover:border-accent hover:text-accent">High-Tops</a>
          <a href="/blog" class="rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-ink border border-stone hover:border-accent hover:text-accent">Size &amp; Care Guides</a>
        </div>
      </div>
    </div>
  </div>

  <!-- GDPR Cookie Consent Banner -->
  <div id="cookie-banner" class="cookie-banner-enter fixed bottom-4 left-4 right-4 z-[95] mx-auto hidden max-w-4xl rounded-2xl border border-stone bg-white/95 p-5 shadow-editorial backdrop-blur-xl sm:p-6" role="region" aria-label="Cookie consent notice">
    <div class="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      <div class="max-w-2xl">
        <div class="flex items-center gap-2">
          <span class="h-2.5 w-2.5 rounded-full bg-accent"></span>
          <h3 class="font-display text-sm font-extrabold uppercase tracking-wider text-ink">Your Privacy &amp; Cookie Choices</h3>
        </div>
        <p class="mt-1.5 text-xs leading-relaxed text-charcoal sm:text-sm">
          We use strictly necessary cookies to run your bag and account, and optional cookies to remember preferences and improve site performance. Read our <a href="/cookies" class="font-semibold text-accent underline underline-offset-2">Cookie Policy</a>, <a href="/privacy" class="font-semibold text-accent underline underline-offset-2">Privacy Policy</a>, and <a href="/gdpr" class="font-semibold text-accent underline underline-offset-2">GDPR Notice</a>.
        </p>
      </div>
      <div class="flex flex-wrap items-center gap-2.5 lg:shrink-0">
        <button type="button" id="cookie-customize-btn" class="rounded-full border border-stone px-4 py-2.5 text-xs font-bold text-ink transition hover:border-ink">Customize</button>
        <button type="button" id="cookie-reject-btn" class="rounded-full border border-ink px-4 py-2.5 text-xs font-bold text-ink transition hover:bg-surface">Reject Optional</button>
        <button type="button" id="cookie-accept-btn" class="rounded-full bg-ink px-5 py-2.5 text-xs font-bold text-canvas transition hover:bg-accent">Accept All</button>
      </div>
    </div>
  </div>

  <!-- Cookie Preferences Modal -->
  <div id="cookie-modal" class="fixed inset-0 z-[120] hidden items-center justify-center bg-ink/55 p-4 backdrop-blur-sm" role="dialog" aria-label="Manage Cookie Preferences">
    <div class="w-full max-w-lg rounded-2xl border border-stone bg-white p-6 shadow-2xl sm:p-7">
      <div class="flex items-start justify-between gap-4">
        <div>
          <h3 class="font-display text-xl font-extrabold text-ink">Cookie Preferences Center</h3>
          <p class="mt-1 text-xs text-muted">GDPR-compliant controls. Change or withdraw consent anytime.</p>
        </div>
        <button type="button" id="close-cookie-modal" aria-label="Close cookie preferences" class="flex h-8 w-8 items-center justify-center rounded-full bg-surface text-sm font-bold text-ink hover:bg-ink hover:text-canvas">✕</button>
      </div>
      <div class="mt-5 space-y-3">
        <div class="flex items-center justify-between rounded-xl border border-stone bg-canvas p-4">
          <div class="pr-4">
            <p class="text-sm font-bold text-ink">Strictly Necessary</p>
            <p class="text-xs text-muted">Security, signed sessions, cart persistence, and saving consent choices.</p>
          </div>
          <span class="shrink-0 rounded-full bg-emerald-100 px-3 py-1 text-[11px] font-bold text-emerald-800">Always On</span>
        </div>
        <label class="flex cursor-pointer items-center justify-between rounded-xl border border-stone bg-white p-4 hover:border-ink/40">
          <div class="pr-4">
            <p class="text-sm font-bold text-ink">Functional</p>
            <p class="text-xs text-muted">Remembers preferred shoe sizing and recent catalog filters.</p>
          </div>
          <input type="checkbox" id="pref-functional" class="h-5 w-5 accent-accent" />
        </label>
        <label class="flex cursor-pointer items-center justify-between rounded-xl border border-stone bg-white p-4 hover:border-ink/40">
          <div class="pr-4">
            <p class="text-sm font-bold text-ink">Analytics</p>
            <p class="text-xs text-muted">Helps us measure page speed and improve search &amp; navigation.</p>
          </div>
          <input type="checkbox" id="pref-analytics" class="h-5 w-5 accent-accent" />
        </label>
        <label class="flex cursor-pointer items-center justify-between rounded-xl border border-stone bg-white p-4 hover:border-ink/40">
          <div class="pr-4">
            <p class="text-sm font-bold text-ink">Marketing</p>
            <p class="text-xs text-muted">Optional limited-drop alerts and campaign attribution.</p>
          </div>
          <input type="checkbox" id="pref-marketing" class="h-5 w-5 accent-accent" />
        </label>
      </div>
      <div class="mt-6 flex flex-wrap items-center justify-end gap-2.5">
        <button type="button" id="cookie-save-reject" class="rounded-full border border-stone px-4 py-2.5 text-xs font-bold text-ink hover:border-ink">Reject Optional</button>
        <button type="button" id="cookie-save-prefs" class="rounded-full bg-ink px-5 py-2.5 text-xs font-bold text-canvas hover:bg-accent">Save Preferences</button>
      </div>
    </div>
  </div>

  <!-- Toast Container -->
  <div id="toast-container" class="pointer-events-none fixed bottom-6 right-6 z-[130] flex flex-col gap-2" aria-live="polite"></div>

  <script src="/js/main.js" defer></script>
  ${extraScripts}
</body>
</html>`;
}

module.exports = { renderLayout };
