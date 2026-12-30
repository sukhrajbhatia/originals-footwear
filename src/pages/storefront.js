const { escapeHtml } = require("../seo");
const { renderProductCard, renderBlogCard } = require("../components");

function renderHomePage({ featuredProducts, allProducts, latestBlogs }) {
  const categories = [
    { name: "Running", tag: "Energy Return", img: "/images/shoe-runner.jpg", count: allProducts.filter((p) => p.category === "Running").length },
    { name: "Classics", tag: "Full-Grain Leather", img: "/images/shoe-leather.jpg", count: allProducts.filter((p) => p.category === "Classics").length },
    { name: "High-Tops", tag: "Court Heritage", img: "/images/shoe-hightop.jpg", count: allProducts.filter((p) => p.category === "High-Tops").length },
    { name: "Lifestyle", tag: "Sculpted Suede", img: "/images/shoe-lifestyle.jpg", count: allProducts.filter((p) => p.category === "Lifestyle").length }
  ];

  const heroItems = featuredProducts.slice(0, 3);

  return `
  <!-- EDITORIAL HERO SECTION -->
  <section class="relative overflow-hidden bg-canvas pb-16 pt-8 sm:pb-24 sm:pt-12 lg:pb-28">
    <div aria-hidden="true" class="pointer-events-none absolute -right-24 -top-24 h-[520px] w-[520px] rounded-full bg-accent/10 blur-3xl"></div>
    <div aria-hidden="true" class="pointer-events-none absolute -left-24 bottom-0 h-[360px] w-[360px] rounded-full bg-stone/70 blur-3xl"></div>

    <div class="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div class="grid items-center gap-12 lg:grid-cols-12">
        <!-- Hero Left Copy -->
        <div class="lg:col-span-6">
          <div class="hero-enter inline-flex items-center gap-2.5 rounded-full border border-stone bg-white/80 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.14em] text-ink backdrop-blur">
            <span class="pulse-dot h-2 w-2 rounded-full bg-accent"></span>
            2026 Flagship Collection
          </div>

          <h1 class="hero-enter-2 mt-6 font-display text-5xl font-black leading-[0.95] tracking-tight text-ink sm:text-6xl xl:text-7xl">
            CRAFTED<br />
            FOR <span class="relative inline-block text-accent">MOTION<svg aria-hidden="true" class="absolute -bottom-2 left-0 w-full" viewBox="0 0 260 14" fill="none"><path d="M2 10C65 2 195 2 258 9" stroke="#E03A2F" stroke-width="4" stroke-linecap="round"/></svg></span><br />
            BUILT TO LAST.
          </h1>

          <p class="hero-enter-3 mt-6 max-w-lg text-base leading-relaxed text-charcoal sm:text-lg">
            Discover <strong>Originals</strong> — architectural running trainers, minimalist white leather sneakers, and sustainable everyday silhouettes engineered with honest materials and zero clutter.
          </p>

          <div class="hero-enter-4 mt-8 flex flex-wrap items-center gap-3.5">
            <a href="/shop" class="btn-magnetic rounded-full bg-ink px-8 py-4 text-xs font-bold uppercase tracking-[0.16em] text-canvas shadow-editorial">
              Shop Collection
              <svg class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M5 12h14m-6-6 6 6-6 6"/></svg>
            </a>
            <a href="/blog" class="inline-flex items-center gap-2 rounded-full border border-ink/25 bg-white/75 px-7 py-4 text-xs font-bold uppercase tracking-[0.16em] text-ink transition hover:border-ink hover:bg-white">
              Read Style &amp; Fit Guides
            </a>
          </div>

          <!-- Compact Hero Trust Stats -->
          <div class="hero-enter-4 mt-10 grid max-w-md grid-cols-3 gap-6 border-t border-stone pt-6">
            <div>
              <p class="font-display text-2xl font-black text-ink sm:text-3xl" data-count-to="4.9" data-decimals="1">4.9</p>
              <p class="text-[11px] font-semibold uppercase tracking-wider text-muted">Avg. Rating</p>
            </div>
            <div>
              <p class="font-display text-2xl font-black text-ink sm:text-3xl" data-count-to="42" data-suffix="K+">42K+</p>
              <p class="text-[11px] font-semibold uppercase tracking-wider text-muted">Pairs Worn</p>
            </div>
            <div>
              <p class="font-display text-2xl font-black text-ink sm:text-3xl" data-count-to="30" data-suffix="d">30d</p>
              <p class="text-[11px] font-semibold uppercase tracking-wider text-muted">Wear Trial</p>
            </div>
          </div>
        </div>

        <!-- Hero Right Floating Sneaker Stage -->
        <div class="relative lg:col-span-6">
          <div class="relative mx-auto max-w-2xl">
            <div class="relative overflow-hidden rounded-[2rem] border border-stone/70 bg-surface shadow-editorial">
              <img
                id="hero-stage-img"
                src="${escapeHtml(heroItems[0]?.image || "/images/hero-sneaker.jpg")}"
                alt="Originals Flagship 01 bone-white, obsidian black, and vermilion red sneaker floating in studio"
                width="1280"
                height="720"
                fetchpriority="high"
                class="hero-float aspect-[16/11] w-full object-cover object-center transition duration-500"
              />
              <div class="hero-shadow pointer-events-none mx-auto -mt-8 h-5 w-1/2 rounded-full bg-ink/25 blur-xl"></div>

              <!-- Floating Spec Card -->
              <div class="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-4 rounded-2xl border border-white/60 bg-white/88 px-5 py-3.5 backdrop-blur-lg sm:bottom-6 sm:left-6 sm:right-6">
                <div>
                  <p id="hero-stage-badge" class="text-[10px] font-bold uppercase tracking-[0.18em] text-accent">${escapeHtml(heroItems[0]?.badge || "Flagship")}</p>
                  <p id="hero-stage-name" class="font-display text-base font-extrabold text-ink sm:text-lg">${escapeHtml(heroItems[0]?.name || "Originals Flagship 01")}</p>
                </div>
                <div class="flex items-center gap-3">
                  <span id="hero-stage-price" class="font-mono text-lg font-bold text-ink">$${Number(heroItems[0]?.price || 165).toFixed(0)}</span>
                  <a id="hero-stage-link" href="/product/${escapeHtml(heroItems[0]?.slug || "originals-flagship-01")}" class="rounded-full bg-ink px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-canvas transition hover:bg-accent">
                    Explore
                  </a>
                </div>
              </div>
            </div>

            <!-- Interactive Hero Switcher Pills -->
            <div class="mt-4 flex flex-wrap items-center justify-center gap-2">
              ${heroItems
                .map(
                  (item, idx) => `
                  <button
                    type="button"
                    data-hero-switch
                    data-img="${escapeHtml(item.image)}"
                    data-name="${escapeHtml(item.name)}"
                    data-badge="${escapeHtml(item.badge || "Featured")}"
                    data-price="$${Number(item.price).toFixed(0)}"
                    data-href="/product/${escapeHtml(item.slug)}"
                    class="rounded-full border px-4 py-1.5 text-xs font-bold transition ${
                      idx === 0
                        ? "border-ink bg-ink text-canvas"
                        : "border-stone bg-white text-charcoal hover:border-ink hover:text-ink"
                    }"
                  >
                    0${idx + 1} · ${escapeHtml(item.name.split(" ").slice(0, 2).join(" "))}
                  </button>`
                )
                .join("")}
            </div>

            <!-- Rotating Stamp Badge -->
            <div aria-hidden="true" class="pointer-events-none absolute -right-4 -top-6 hidden h-24 w-24 items-center justify-center rounded-full bg-accent text-white shadow-glow lg:flex">
              <svg class="spin-slow h-20 w-20" viewBox="0 0 100 100">
                <defs><path id="stampCircle" d="M 50,50 m -36,0 a 36,36 0 1,1 72,0 a 36,36 0 1,1 -72,0"/></defs>
                <text fill="#FFFFFF" font-size="9.5" font-weight="800" letter-spacing="2.4">
                  <textPath href="#stampCircle">ORIGINALS • EST 2026 • CRAFT •</textPath>
                </text>
              </svg>
              <span class="absolute font-display text-lg font-black">O.</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- KINETIC INFINITE MARQUEE -->
  <div class="marquee-wrapper overflow-hidden border-y border-ink bg-ink py-4 text-canvas" aria-hidden="true">
    <div class="marquee-track flex items-center gap-10 font-display text-sm font-black uppercase tracking-[0.22em]">
      ${Array(2)
        .fill(
          `<span>Originals Footwear</span><span class="text-accent">✦</span>
           <span>Full-Grain LWG Leather</span><span class="text-accent">✦</span>
           <span>Carbon-Plate Velocity</span><span class="text-accent">✦</span>
           <span>30-Day Wear Trial</span><span class="text-accent">✦</span>
           <span>Recycled Knit Engineering</span><span class="text-accent">✦</span>
           <span>Designed For Motion</span><span class="text-accent">✦</span>`
        )
        .join("")}
    </div>
  </div>

  <!-- SHOP BY SILHOUETTE -->
  <section class="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
    <div class="reveal flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
      <div>
        <p class="text-xs font-bold uppercase tracking-[0.2em] text-accent">Categories</p>
        <h2 class="mt-2 font-display text-3xl font-black tracking-tight text-ink sm:text-4xl">Find Your Silhouette</h2>
      </div>
      <a href="/shop" class="link-underline text-xs font-bold uppercase tracking-[0.16em] text-ink">View All ${allProducts.length} Styles →</a>
    </div>

    <div class="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
      ${categories
        .map(
          (cat, i) => `
          <a href="/shop?category=${encodeURIComponent(cat.name)}" class="reveal delay-${i + 1} group relative overflow-hidden rounded-2xl border border-stone bg-surface p-3 transition duration-300 hover:-translate-y-1.5 hover:shadow-editorial">
            <div class="aspect-square overflow-hidden rounded-xl bg-canvas">
              <img src="${cat.img}" alt="${cat.name} shoes by Originals" width="500" height="500" loading="lazy" class="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
            </div>
            <div class="flex items-center justify-between px-2 pb-1 pt-4">
              <div>
                <h3 class="font-display text-lg font-extrabold text-ink group-hover:text-accent transition">${cat.name}</h3>
                <p class="text-xs text-muted">${cat.tag}</p>
              </div>
              <span class="flex h-9 w-9 items-center justify-center rounded-full bg-white font-mono text-xs font-bold text-ink shadow-sm transition group-hover:bg-ink group-hover:text-canvas">${cat.count}</span>
            </div>
          </a>`
        )
        .join("")}
    </div>
  </section>

  <!-- FEATURED DROPS -->
  <section class="border-y border-stone/80 bg-surface/60 py-20">
    <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div class="reveal flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p class="text-xs font-bold uppercase tracking-[0.2em] text-accent">Bestsellers &amp; Drops</p>
          <h2 class="mt-2 font-display text-3xl font-black tracking-tight text-ink sm:text-4xl">Featured Footwear</h2>
        </div>
        <div class="flex flex-wrap gap-2">
          <a href="/shop" class="rounded-full bg-ink px-4 py-2 text-xs font-bold text-canvas">All</a>
          <a href="/shop?category=Running" class="rounded-full border border-stone bg-white px-4 py-2 text-xs font-bold text-ink hover:border-ink">Running</a>
          <a href="/shop?category=Classics" class="rounded-full border border-stone bg-white px-4 py-2 text-xs font-bold text-ink hover:border-ink">Classics</a>
          <a href="/shop?category=Limited" class="rounded-full border border-stone bg-white px-4 py-2 text-xs font-bold text-ink hover:border-ink">Limited</a>
        </div>
      </div>

      <div class="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        ${featuredProducts.slice(0, 8).map((p, idx) => renderProductCard(p, idx)).join("")}
      </div>
    </div>
  </section>

  <!-- DARK EDITORIAL CRAFT SECTION -->
  <section class="bg-obsidian py-24 text-canvas">
    <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div class="grid items-center gap-12 lg:grid-cols-12">
        <div class="reveal reveal-left lg:col-span-6">
          <div class="relative overflow-hidden rounded-[2rem] border border-white/10">
            <img src="/images/brand-craft.jpg" alt="Originals shoe craftsman hand-stitching full-grain leather upper over a wooden last" width="1280" height="720" loading="lazy" class="aspect-[16/11] w-full object-cover" />
            <div class="absolute bottom-5 left-5 rounded-xl border border-white/15 bg-obsidian/80 px-4 py-3 backdrop-blur-md">
              <p class="font-mono text-xs text-accent">ATELIER SPEC 04</p>
              <p class="text-sm font-bold text-white">360° Sidewall-Stitched Cupsole</p>
            </div>
          </div>
        </div>
        <div class="reveal reveal-right lg:col-span-6">
          <p class="text-xs font-bold uppercase tracking-[0.22em] text-accent">Craft &amp; Sustainability</p>
          <h2 class="mt-3 font-display text-4xl font-black leading-[1.05] text-white sm:text-5xl">
            Quiet Design.<br />Obsessive Engineering.
          </h2>
          <p class="mt-5 text-base leading-relaxed text-canvas/70">
            Every Originals pair begins on a custom-carved wooden last and ends with traceable LWG-certified leather, 100% recycled PET knit yarns, natural cork footbeds, and solvent-free adhesives—built to outlast passing trends.
          </p>
          <div class="mt-8 grid grid-cols-2 gap-5 border-y border-white/10 py-6">
            <div>
              <p class="font-display text-3xl font-black text-accent" data-count-to="68" data-suffix="%">68%</p>
              <p class="mt-1 text-xs uppercase tracking-wider text-canvas/60">Recycled &amp; Bio Materials</p>
            </div>
            <div>
              <p class="font-display text-3xl font-black text-white" data-count-to="100" data-suffix="%">100%</p>
              <p class="mt-1 text-xs uppercase tracking-wider text-canvas/60">FSC Recyclable Packaging</p>
            </div>
          </div>
          <div class="mt-8 flex flex-wrap gap-4">
            <a href="/about" class="btn-magnetic rounded-full bg-canvas px-7 py-3.5 text-xs font-bold uppercase tracking-[0.16em] text-ink" style="--btn-fill:#E03A2F">Our Heritage Story</a>
            <a href="/blog/sustainable-footwear-explained-recycled-materials-eco-sneakers" class="inline-flex items-center gap-2 rounded-full border border-white/25 px-6 py-3.5 text-xs font-bold uppercase tracking-[0.16em] text-white hover:border-white">Read Eco Report →</a>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- SEO JOURNAL & BLOG SHOWCASE (All 6 Traffic Guides Accessible) -->
  <section class="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
    <div class="reveal flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
      <div>
        <p class="text-xs font-bold uppercase tracking-[0.2em] text-accent">The Originals Journal</p>
        <h2 class="mt-2 font-display text-3xl font-black tracking-tight text-ink sm:text-4xl">Guides, Care &amp; Sneaker Culture</h2>
        <p class="mt-2 max-w-xl text-sm text-muted">Expert insights on running biomechanics, white leather care, styling lookbooks, sizing charts, and sustainable shoemaking.</p>
      </div>
      <a href="/blog" class="link-underline text-xs font-bold uppercase tracking-[0.16em] text-ink">Explore All ${latestBlogs.length} Articles →</a>
    </div>

    <div class="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      ${latestBlogs.slice(0, 6).map((b, idx) => renderBlogCard(b, idx)).join("")}
    </div>
  </section>

  <!-- TRUST & GUARANTEE STRIP -->
  <section class="mx-auto max-w-7xl px-4 pb-6 sm:px-6 lg:px-8">
    <div class="reveal grid gap-4 rounded-[2rem] border border-stone bg-white p-6 shadow-card sm:grid-cols-2 sm:p-8 lg:grid-cols-4">
      <div class="flex items-start gap-3.5">
        <span class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent">
          <svg class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 0 0 3-3V8a3 3 0 0 0-3-3H6a3 3 0 0 0-3 3v8a3 3 0 0 0 3 3Z"/></svg>
        </span>
        <div>
          <h3 class="font-display text-sm font-extrabold text-ink">Free Shipping $120+</h3>
          <p class="mt-0.5 text-xs text-muted">Tracked express delivery worldwide.</p>
        </div>
      </div>
      <div class="flex items-start gap-3.5">
        <span class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-surface text-ink">
          <svg class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 0 0 4.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 0 1-15.357-2m15.357 2H15"/></svg>
        </span>
        <div>
          <h3 class="font-display text-sm font-extrabold text-ink">30-Day Free Exchanges</h3>
          <p class="mt-0.5 text-xs text-muted">Effortless sizing swaps or refunds.</p>
        </div>
      </div>
      <div class="flex items-start gap-3.5">
        <span class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-surface text-ink">
          <svg class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0 1 12 2.944a11.955 11.955 0 0 1-8.618 3.04A12.02 12.02 0 0 0 3 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016Z"/></svg>
        </span>
        <div>
          <h3 class="font-display text-sm font-extrabold text-ink">GDPR &amp; Privacy First</h3>
          <p class="mt-0.5 text-xs text-muted">Full consent &amp; data-export control.</p>
        </div>
      </div>
      <div class="flex items-start gap-3.5">
        <span class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-surface text-ink">
          <svg class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 3v18m9-9H3"/></svg>
        </span>
        <div>
          <h3 class="font-display text-sm font-extrabold text-ink">1-Year Craft Warranty</h3>
          <p class="mt-0.5 text-xs text-muted">Stitching &amp; cupsole protection.</p>
        </div>
      </div>
    </div>
  </section>`;
}

function renderShopPage({ products, categories, activeCategory, query, sort }) {
  return `
  <section class="border-b border-stone bg-surface/60 py-14">
    <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <nav aria-label="Breadcrumb" class="mb-4 text-xs font-semibold text-muted">
        <a href="/" class="hover:text-ink">Home</a> <span class="mx-1.5">/</span> <span class="text-ink">Shop</span>
      </nav>
      <div class="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 class="font-display text-4xl font-black tracking-tight text-ink sm:text-5xl">
            ${activeCategory && activeCategory !== "All" ? `${escapeHtml(activeCategory)} Shoes` : "All Originals Footwear"}
          </h1>
          <p class="mt-2 max-w-xl text-sm text-charcoal">
            Performance running trainers, full-grain leather sneakers, retro high-tops, and sustainable trail silhouettes—built for daily miles.
          </p>
        </div>
        <p class="font-mono text-xs font-bold uppercase tracking-wider text-muted">${products.length} style${products.length === 1 ? "" : "s"}</p>
      </div>
    </div>
  </section>

  <section class="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
    <!-- Filter Bar -->
    <form action="/shop" method="GET" class="mb-8 flex flex-col gap-4 rounded-2xl border border-stone bg-white p-4 shadow-card lg:flex-row lg:items-center lg:justify-between">
      <div class="flex flex-wrap gap-2">
        ${["All", ...categories]
          .map((cat) => {
            const selected = (activeCategory || "All") === cat;
            return `<a href="/shop?category=${encodeURIComponent(cat)}${query ? `&q=${encodeURIComponent(query)}` : ""}${sort ? `&sort=${encodeURIComponent(sort)}` : ""}" class="rounded-full px-4 py-2 text-xs font-bold transition ${
              selected ? "bg-ink text-canvas" : "border border-stone bg-canvas text-ink hover:border-ink"
            }">${escapeHtml(cat)}</a>`;
          })
          .join("")}
      </div>

      <div class="flex flex-col gap-2 sm:flex-row sm:items-center">
        ${activeCategory && activeCategory !== "All" ? `<input type="hidden" name="category" value="${escapeHtml(activeCategory)}" />` : ""}
        <input
          type="search"
          name="q"
          value="${escapeHtml(query || "")}"
          placeholder="Search shoe name or material..."
          class="rounded-full border border-stone bg-canvas px-4 py-2 text-xs font-medium text-ink focus:border-ink focus:outline-none"
        />
        <select name="sort" onchange="this.form.submit()" class="rounded-full border border-stone bg-canvas px-4 py-2 text-xs font-bold text-ink focus:border-ink focus:outline-none">
          <option value="featured" ${sort === "featured" ? "selected" : ""}>Sort: Featured</option>
          <option value="price-asc" ${sort === "price-asc" ? "selected" : ""}>Price: Low → High</option>
          <option value="price-desc" ${sort === "price-desc" ? "selected" : ""}>Price: High → Low</option>
          <option value="rating" ${sort === "rating" ? "selected" : ""}>Top Rated</option>
        </select>
        <button type="submit" class="rounded-full bg-ink px-5 py-2 text-xs font-bold text-canvas hover:bg-accent transition">Filter</button>
      </div>
    </form>

    ${
      products.length
        ? `<div class="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">${products.map((p, i) => renderProductCard(p, i)).join("")}</div>`
        : `<div class="rounded-2xl border border-stone bg-white p-14 text-center">
            <h2 class="font-display text-2xl font-bold text-ink">No sneakers match your search</h2>
            <p class="mt-2 text-sm text-muted">Try clearing your filters or exploring another category.</p>
            <a href="/shop" class="mt-5 inline-flex rounded-full bg-ink px-6 py-3 text-xs font-bold uppercase tracking-wider text-canvas hover:bg-accent">Reset Filters</a>
           </div>`
    }
  </section>`;
}

function renderProductPage({ product, relatedProducts, reviews }) {
  let gallery = [product.image];
  let colors = [];
  let sizes = ["39", "40", "41", "42", "43", "44"];
  let specs = {};
  try { gallery = JSON.parse(product.gallery || "[]"); } catch {}
  if (!gallery.length) gallery = [product.image];
  try { colors = JSON.parse(product.colors || "[]"); } catch {}
  try { sizes = JSON.parse(product.sizes || "[]"); } catch {}
  try { specs = JSON.parse(product.specs || "{}"); } catch {}
  const hasSale = Number(product.compare_price) > Number(product.price);

  return `
  <section class="mx-auto max-w-7xl px-4 pb-16 pt-8 sm:px-6 lg:px-8">
    <nav aria-label="Breadcrumb" class="mb-6 text-xs font-semibold text-muted">
      <a href="/" class="hover:text-ink">Home</a>
      <span class="mx-1.5">/</span>
      <a href="/shop" class="hover:text-ink">Shop</a>
      <span class="mx-1.5">/</span>
      <a href="/shop?category=${encodeURIComponent(product.category)}" class="hover:text-ink">${escapeHtml(product.category)}</a>
      <span class="mx-1.5">/</span>
      <span class="text-ink">${escapeHtml(product.name)}</span>
    </nav>

    <div class="grid gap-12 lg:grid-cols-12">
      <!-- Gallery -->
      <div class="lg:col-span-7">
        <div class="overflow-hidden rounded-[2rem] border border-stone bg-surface shadow-card">
          <img
            id="pdp-main-img"
            src="${escapeHtml(gallery[0])}"
            alt="${escapeHtml(product.name)} — ${escapeHtml(product.category)} shoe by Originals"
            width="900"
            height="900"
            fetchpriority="high"
            class="aspect-square w-full object-cover transition duration-500"
          />
        </div>
        ${
          gallery.length > 1
            ? `<div class="mt-4 flex gap-3 overflow-x-auto pb-1">
                ${gallery
                  .map(
                    (img, i) => `
                  <button type="button" data-pdp-thumb="${escapeHtml(img)}" class="h-24 w-24 shrink-0 overflow-hidden rounded-xl border-2 ${
                    i === 0 ? "border-ink" : "border-stone"
                  } bg-surface transition hover:border-ink">
                    <img src="${escapeHtml(img)}" alt="${escapeHtml(product.name)} view ${i + 1}" class="h-full w-full object-cover" />
                  </button>`
                  )
                  .join("")}
               </div>`
            : ""
        }
      </div>

      <!-- Details & Add to Bag -->
      <div class="lg:col-span-5">
        <div class="flex items-center gap-2.5">
          <span class="rounded-full bg-surface px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-ink">${escapeHtml(product.category)}</span>
          ${product.badge ? `<span class="rounded-full bg-accent px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white">${escapeHtml(product.badge)}</span>` : ""}
          <span class="ml-auto font-mono text-xs text-muted">SKU: ${escapeHtml(product.sku)}</span>
        </div>

        <h1 class="mt-4 font-display text-3xl font-black tracking-tight text-ink sm:text-4xl">${escapeHtml(product.name)}</h1>

        <div class="mt-3 flex items-center gap-3">
          <span class="font-mono text-2xl font-bold text-ink">$${Number(product.price).toFixed(2)}</span>
          ${hasSale ? `<span class="font-mono text-base text-muted line-through">$${Number(product.compare_price).toFixed(2)}</span>` : ""}
          <span class="ml-auto flex items-center gap-1 text-sm font-bold text-ink">
            <svg class="h-4 w-4 fill-accent text-accent" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.957a1 1 0 00.95.69h4.162c.969 0 1.371 1.24.588 1.81l-3.368 2.448a1 1 0 00-.364 1.118l1.286 3.957c.3.921-.755 1.688-1.54 1.118l-3.368-2.448a1 1 0 00-1.175 0l-3.368 2.448c-.784.57-1.838-.197-1.539-1.118l1.285-3.957a1 1 0 00-.364-1.118L2.075 9.384c-.783-.57-.38-1.81.588-1.81h4.162a1 1 0 00.95-.69l1.286-3.957z"/></svg>
            ${Number(product.rating).toFixed(1)} <span class="font-normal text-muted">(${product.review_count})</span>
          </span>
        </div>

        <p class="mt-5 text-sm leading-relaxed text-charcoal">${escapeHtml(product.description)}</p>

        <!-- Colorway Picker -->
        ${
          colors.length
            ? `<div class="mt-7">
                <div class="mb-2.5 flex items-center justify-between text-xs font-bold uppercase tracking-wider">
                  <span class="text-muted">Colorway</span>
                  <span id="pdp-selected-color" class="text-ink">${escapeHtml(colors[0].name)}</span>
                </div>
                <div class="flex flex-wrap gap-2.5">
                  ${colors
                    .map(
                      (c, i) => `
                    <button type="button" data-color-pick="${escapeHtml(c.name)}" class="flex items-center gap-2 rounded-full border-2 px-3.5 py-2 text-xs font-semibold transition ${
                      i === 0 ? "border-ink bg-white" : "border-stone bg-canvas hover:border-ink/60"
                    }">
                      <span class="h-4 w-4 rounded-full border border-ink/20" style="background:${escapeHtml(c.hex)}"></span>
                      <span>${escapeHtml(c.name)}</span>
                    </button>`
                    )
                    .join("")}
                </div>
              </div>`
            : ""
        }

        <!-- Size Picker -->
        <div class="mt-7">
          <div class="mb-2.5 flex items-center justify-between text-xs font-bold uppercase tracking-wider">
            <span class="text-muted">Select Size (EU)</span>
            <a href="/blog/sneaker-sizing-guide-measure-feet-perfect-fit-online" class="text-accent underline underline-offset-2">Size Guide</a>
          </div>
          <div class="grid grid-cols-4 gap-2">
            ${sizes
              .map(
                (sz, i) => `
              <button type="button" data-size-pick="${escapeHtml(sz)}" class="rounded-xl border-2 py-3 font-mono text-sm font-bold transition ${
                sz === "42" || (i === 0 && !sizes.includes("42"))
                  ? "border-ink bg-ink text-canvas"
                  : "border-stone bg-white text-ink hover:border-ink"
              }">${escapeHtml(sz)}</button>`
              )
              .join("")}
          </div>
        </div>

        <!-- Stock & CTA -->
        <div class="mt-7">
          <p class="mb-3 flex items-center gap-2 text-xs font-semibold ${product.stock > 0 ? "text-emerald-700" : "text-accent"}">
            <span class="h-2 w-2 rounded-full ${product.stock > 0 ? "bg-emerald-500" : "bg-accent"}"></span>
            ${product.stock > 0 ? `In Stock — ${product.stock} pairs ready to ship` : "Currently Sold Out"}
          </p>
          <button
            type="button"
            id="pdp-add-btn"
            data-product='${escapeHtml(JSON.stringify({ id: product.id, name: product.name, slug: product.slug, price: product.price, image: product.image }))}'
            data-default-color="${escapeHtml(colors[0]?.name || "Default")}"
            data-default-size="${sizes.includes("42") ? "42" : sizes[0] || "42"}"
            ${product.stock <= 0 ? "disabled" : ""}
            class="btn-magnetic w-full rounded-full bg-ink px-8 py-4 text-xs font-bold uppercase tracking-[0.18em] text-canvas shadow-editorial disabled:opacity-40"
          >
            Add to Bag — $${Number(product.price).toFixed(2)}
          </button>
        </div>

        <!-- Technical Specs -->
        <div class="mt-8 rounded-2xl border border-stone bg-white p-5">
          <h2 class="font-display text-xs font-bold uppercase tracking-[0.18em] text-muted">Specifications</h2>
          <dl class="mt-3 divide-y divide-stone/70 text-sm">
            ${Object.entries(specs)
              .map(
                ([k, v]) => `
              <div class="flex items-center justify-between gap-4 py-2.5">
                <dt class="font-medium text-muted">${escapeHtml(k)}</dt>
                <dd class="text-right font-semibold text-ink">${escapeHtml(v)}</dd>
              </div>`
              )
              .join("")}
          </dl>
        </div>
      </div>
    </div>

    <!-- Reviews Section -->
    <div class="mt-20 border-t border-stone pt-14">
      <div class="grid gap-10 lg:grid-cols-12">
        <div class="lg:col-span-5">
          <p class="text-xs font-bold uppercase tracking-[0.2em] text-accent">Verified Wearers</p>
          <h2 class="mt-2 font-display text-3xl font-black text-ink">Customer Reviews</h2>
          <p class="mt-2 text-sm text-muted">Share your fit, comfort, and mileage experience with ${escapeHtml(product.name)}.</p>

          <form id="review-form" data-product-id="${product.id}" class="mt-6 space-y-4 rounded-2xl border border-stone bg-white p-5 shadow-card">
            <div>
              <label for="rev-author" class="mb-1 block text-xs font-bold uppercase tracking-wider text-muted">Your Name</label>
              <input id="rev-author" required type="text" placeholder="e.g. Kabir S." class="w-full rounded-xl border border-stone bg-canvas px-4 py-2.5 text-sm focus:border-ink focus:outline-none" />
            </div>
            <div>
              <label for="rev-rating" class="mb-1 block text-xs font-bold uppercase tracking-wider text-muted">Rating</label>
              <select id="rev-rating" class="w-full rounded-xl border border-stone bg-canvas px-4 py-2.5 text-sm font-semibold focus:border-ink focus:outline-none">
                <option value="5">★★★★★ — Exceptional (5/5)</option>
                <option value="4">★★★★☆ — Great (4/5)</option>
                <option value="3">★★★☆☆ — Good (3/5)</option>
              </select>
            </div>
            <div>
              <label for="rev-comment" class="mb-1 block text-xs font-bold uppercase tracking-wider text-muted">Review</label>
              <textarea id="rev-comment" required rows="3" placeholder="How do they fit and feel on foot?" class="w-full rounded-xl border border-stone bg-canvas px-4 py-2.5 text-sm focus:border-ink focus:outline-none"></textarea>
            </div>
            <button type="submit" class="w-full rounded-full bg-ink py-3 text-xs font-bold uppercase tracking-wider text-canvas hover:bg-accent transition">Post Review</button>
          </form>
        </div>

        <div class="space-y-4 lg:col-span-7" id="reviews-list">
          ${
            reviews.length
              ? reviews
                  .map(
                    (r) => `
              <article class="rounded-2xl border border-stone bg-white p-5">
                <div class="flex items-center justify-between">
                  <p class="font-display text-sm font-extrabold text-ink">${escapeHtml(r.author)}</p>
                  <span class="font-mono text-xs text-accent">${"★".repeat(r.rating)}${"☆".repeat(5 - r.rating)}</span>
                </div>
                <p class="mt-2 text-sm leading-relaxed text-charcoal">${escapeHtml(r.comment)}</p>
              </article>`
                  )
                  .join("")
              : `<p class="rounded-2xl border border-stone bg-white p-6 text-sm text-muted">No written reviews yet. Be the first to share your thoughts!</p>`
          }
        </div>
      </div>
    </div>

    <!-- Related Products -->
    ${
      relatedProducts.length
        ? `<div class="mt-20 border-t border-stone pt-14">
            <h2 class="font-display text-3xl font-black text-ink">You Might Also Like</h2>
            <div class="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">${relatedProducts.slice(0, 4).map((p, i) => renderProductCard(p, i)).join("")}</div>
          </div>`
        : ""
    }
  </section>`;
}

function renderAboutPage() {
  return `
  <section class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
    <nav aria-label="Breadcrumb" class="mb-4 text-xs font-semibold text-muted"><a href="/" class="hover:text-ink">Home</a> / <span class="text-ink">Heritage</span></nav>
    <div class="grid items-center gap-12 lg:grid-cols-12">
      <div class="reveal lg:col-span-6">
        <p class="text-xs font-bold uppercase tracking-[0.2em] text-accent">Our Story</p>
        <h1 class="mt-3 font-display text-4xl font-black leading-[1.02] text-ink sm:text-6xl">Built Without Noise.<br />Made To Move.</h1>
        <p class="mt-6 text-base leading-relaxed text-charcoal">
          Founded by runners, industrial designers, and material engineers, <strong>Originals</strong> began with a simple frustration: modern footwear forced people to choose between disposable hype, loud logos, and genuine all-day comfort.
        </p>
        <p class="mt-4 text-base leading-relaxed text-charcoal">
          Every silhouette we craft unites archival court and track proportions with responsible LWG-certified leather, recycled engineered knits, natural cork footbeds, and sidewall-stitched soles built to endure thousands of kilometers.
        </p>
        <div class="mt-8 flex flex-wrap gap-3">
          <a href="/shop" class="btn-magnetic rounded-full bg-ink px-7 py-3.5 text-xs font-bold uppercase tracking-wider text-canvas">Explore Shoes</a>
          <a href="/contact" class="rounded-full border border-ink px-7 py-3.5 text-xs font-bold uppercase tracking-wider text-ink hover:bg-surface">Get in Touch</a>
        </div>
      </div>
      <div class="reveal reveal-right lg:col-span-6">
        <img src="/images/brand-craft.jpg" alt="Inside the Originals shoemaking atelier" width="1280" height="720" class="w-full rounded-[2rem] border border-stone object-cover shadow-editorial" />
      </div>
    </div>

    <div class="mt-20 grid gap-6 md:grid-cols-3">
      <div class="reveal delay-1 rounded-2xl border border-stone bg-white p-7 shadow-card">
        <p class="font-mono text-xs font-bold text-accent">01 / DESIGN</p>
        <h2 class="mt-2 font-display text-xl font-extrabold text-ink">Timeless Proportion</h2>
        <p class="mt-2 text-sm leading-relaxed text-muted">Balanced cupsoles, restrained palettes, and tactile suede accents that pair with running tights or tailored wool alike.</p>
      </div>
      <div class="reveal delay-2 rounded-2xl border border-stone bg-white p-7 shadow-card">
        <p class="font-mono text-xs font-bold text-accent">02 / MATERIALS</p>
        <h2 class="mt-2 font-display text-xl font-extrabold text-ink">Traceable &amp; Responsible</h2>
        <p class="mt-2 text-sm leading-relaxed text-muted">LWG tanneries, 100% recycled PET knits, bio-based EVA foams, and antimicrobial natural cork insoles inside every box.</p>
      </div>
      <div class="reveal delay-3 rounded-2xl border border-stone bg-white p-7 shadow-card">
        <p class="font-mono text-xs font-bold text-accent">03 / LONGEVITY</p>
        <h2 class="mt-2 font-display text-xl font-extrabold text-ink">Made To Be Worn Harder</h2>
        <p class="mt-2 text-sm leading-relaxed text-muted">360° stitched cupsoles and replaceable insoles extend wear life and dramatically cut per-year carbon footprint.</p>
      </div>
    </div>
  </section>`;
}

function renderContactPage() {
  return `
  <section class="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
    <nav aria-label="Breadcrumb" class="mb-4 text-xs font-semibold text-muted"><a href="/" class="hover:text-ink">Home</a> / <span class="text-ink">Contact</span></nav>
    <div class="grid gap-12 lg:grid-cols-12">
      <div class="lg:col-span-5">
        <p class="text-xs font-bold uppercase tracking-[0.2em] text-accent">Contact Originals</p>
        <h1 class="mt-2 font-display text-4xl font-black text-ink sm:text-5xl">Talk to a Fit Specialist</h1>
        <p class="mt-4 text-sm leading-relaxed text-charcoal">
          Questions about EU/UK sizing, order status, wholesale partnerships, press kits, or GDPR privacy requests? We reply within one business day.
        </p>
        <div class="mt-8 space-y-4 text-sm">
          <div class="rounded-2xl border border-stone bg-white p-5">
            <p class="font-mono text-xs font-bold uppercase text-muted">Email</p>
            <a href="mailto:hello@originalsfootwear.com" class="mt-1 block font-semibold text-ink hover:text-accent">hello@originalsfootwear.com</a>
          </div>
          <div class="rounded-2xl border border-stone bg-white p-5">
            <p class="font-mono text-xs font-bold uppercase text-muted">Studio &amp; HQ</p>
            <p class="mt-1 font-semibold text-ink">Originals Footwear Atelier, Nagpur, Maharashtra, India</p>
          </div>
          <div class="rounded-2xl border border-stone bg-white p-5">
            <p class="font-mono text-xs font-bold uppercase text-muted">Quick Links</p>
            <div class="mt-2 flex flex-wrap gap-2 text-xs font-bold">
              <a href="/blog/sneaker-sizing-guide-measure-feet-perfect-fit-online" class="rounded-full bg-surface px-3 py-1 hover:bg-accent hover:text-white transition">Size Guide</a>
              <a href="/gdpr" class="rounded-full bg-surface px-3 py-1 hover:bg-accent hover:text-white transition">GDPR Center</a>
              <a href="/terms" class="rounded-full bg-surface px-3 py-1 hover:bg-accent hover:text-white transition">Returns Terms</a>
            </div>
          </div>
        </div>
      </div>

      <div class="lg:col-span-7">
        <form id="contact-form" class="space-y-4 rounded-[2rem] border border-stone bg-white p-6 shadow-editorial sm:p-8">
          <div class="grid gap-4 sm:grid-cols-2">
            <div>
              <label for="c-name" class="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted">Full Name</label>
              <input id="c-name" required type="text" placeholder="Your name" class="w-full rounded-xl border border-stone bg-canvas px-4 py-3 text-sm focus:border-ink focus:outline-none" />
            </div>
            <div>
              <label for="c-email" class="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted">Email</label>
              <input id="c-email" required type="email" placeholder="you@example.com" class="w-full rounded-xl border border-stone bg-canvas px-4 py-3 text-sm focus:border-ink focus:outline-none" />
            </div>
          </div>
          <div>
            <label for="c-subject" class="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted">Subject</label>
            <input id="c-subject" required type="text" placeholder="Sizing help, order inquiry, press..." class="w-full rounded-xl border border-stone bg-canvas px-4 py-3 text-sm focus:border-ink focus:outline-none" />
          </div>
          <div>
            <label for="c-message" class="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted">Message</label>
            <textarea id="c-message" required rows="5" placeholder="Tell us how we can help..." class="w-full rounded-xl border border-stone bg-canvas px-4 py-3 text-sm focus:border-ink focus:outline-none"></textarea>
          </div>
          <button type="submit" class="btn-magnetic w-full rounded-full bg-ink py-4 text-xs font-bold uppercase tracking-[0.18em] text-canvas">Send Message</button>
          <p id="contact-status" class="text-sm font-medium"></p>
        </form>
      </div>
    </div>
  </section>`;
}

function renderCheckoutPage({ user }) {
  return `
  <section class="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
    <nav aria-label="Breadcrumb" class="mb-4 text-xs font-semibold text-muted"><a href="/" class="hover:text-ink">Home</a> / <a href="/shop" class="hover:text-ink">Shop</a> / <span class="text-ink">Checkout</span></nav>
    <h1 class="font-display text-3xl font-black text-ink sm:text-4xl">Checkout</h1>
    <div class="mt-8 grid gap-8 lg:grid-cols-12">
      <form id="checkout-form" class="space-y-4 rounded-2xl border border-stone bg-white p-6 shadow-card lg:col-span-7">
        <h2 class="font-display text-lg font-extrabold text-ink">Shipping Details</h2>
        ${!user ? `<p class="rounded-xl bg-surface px-4 py-3 text-xs text-charcoal">Have an account? <a href="/login" class="font-bold text-accent underline">Sign in</a> to save orders to your profile automatically.</p>` : ""}
        <div class="grid gap-4 sm:grid-cols-2">
          <div>
            <label for="chk-name" class="mb-1 block text-xs font-bold uppercase tracking-wider text-muted">Full Name</label>
            <input id="chk-name" required type="text" value="${escapeHtml(user?.name || "")}" class="w-full rounded-xl border border-stone bg-canvas px-4 py-3 text-sm focus:border-ink focus:outline-none" />
          </div>
          <div>
            <label for="chk-contact" class="mb-1 block text-xs font-bold uppercase tracking-wider text-muted">Phone Number</label>
            <input id="chk-contact" required type="tel" value="${escapeHtml(user?.contact || "")}" class="w-full rounded-xl border border-stone bg-canvas px-4 py-3 text-sm focus:border-ink focus:outline-none" />
          </div>
        </div>
        <div>
          <label for="chk-email" class="mb-1 block text-xs font-bold uppercase tracking-wider text-muted">Email Address</label>
          <input id="chk-email" required type="email" value="${escapeHtml(user?.email || "")}" class="w-full rounded-xl border border-stone bg-canvas px-4 py-3 text-sm focus:border-ink focus:outline-none" />
        </div>
        <div>
          <label for="chk-address" class="mb-1 block text-xs font-bold uppercase tracking-wider text-muted">Shipping Address</label>
          <textarea id="chk-address" required rows="3" class="w-full rounded-xl border border-stone bg-canvas px-4 py-3 text-sm focus:border-ink focus:outline-none">${escapeHtml(user?.address || "")}</textarea>
        </div>
        <div>
          <label for="chk-payment" class="mb-1 block text-xs font-bold uppercase tracking-wider text-muted">Payment Method</label>
          <select id="chk-payment" class="w-full rounded-xl border border-stone bg-canvas px-4 py-3 text-sm font-semibold focus:border-ink focus:outline-none">
            <option value="Cash on Delivery">Cash on Delivery</option>
            <option value="Demo Card Payment">Card Payment (Demo)</option>
            <option value="UPI / Instant Pay (Demo)">UPI / Instant Pay (Demo)</option>
          </select>
        </div>
        <button type="submit" id="place-order-btn" class="btn-magnetic w-full rounded-full bg-ink py-4 text-xs font-bold uppercase tracking-[0.18em] text-canvas">Place Order</button>
        <p id="checkout-status" class="text-sm font-medium"></p>
      </form>

      <aside class="h-fit rounded-2xl border border-stone bg-white p-6 shadow-card lg:col-span-5">
        <h2 class="font-display text-lg font-extrabold text-ink">Order Summary</h2>
        <div id="checkout-items" class="mt-4 divide-y divide-stone/70 text-sm"></div>
        <div class="mt-4 space-y-2 border-t border-stone pt-4 text-sm">
          <div class="flex justify-between text-muted"><span>Subtotal</span><span id="chk-subtotal" class="font-mono text-ink">$0.00</span></div>
          <div class="flex justify-between text-muted"><span>Shipping</span><span id="chk-shipping" class="font-mono text-ink">Free</span></div>
          <div class="flex justify-between text-base font-extrabold text-ink"><span>Total</span><span id="chk-total" class="font-mono">$0.00</span></div>
        </div>
      </aside>
    </div>
  </section>`;
}

module.exports = {
  renderHomePage,
  renderShopPage,
  renderProductPage,
  renderAboutPage,
  renderContactPage,
  renderCheckoutPage
};
