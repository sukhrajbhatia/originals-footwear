const { escapeHtml } = require("../seo");
const { renderBlogCard, formatDate } = require("../components");

function renderBlogIndexPage({ blogs, categories, activeCategory }) {
  return `
  <section class="border-b border-stone bg-surface/60 py-14">
    <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <nav aria-label="Breadcrumb" class="mb-4 text-xs font-semibold text-muted"><a href="/" class="hover:text-ink">Home</a> / <span class="text-ink">Journal</span></nav>
      <p class="text-xs font-bold uppercase tracking-[0.2em] text-accent">SEO Journal &amp; Buying Guides</p>
      <h1 class="mt-2 font-display text-4xl font-black tracking-tight text-ink sm:text-5xl">The Originals Footwear Journal</h1>
      <p class="mt-3 max-w-2xl text-sm leading-relaxed text-charcoal sm:text-base">
        Deep-dive guides on choosing running shoes, caring for white leather and suede, mastering streetwear sneaker styling, understanding sustainable materials, and getting the exact size online.
      </p>
      <div class="mt-6 flex flex-wrap gap-2">
        ${["All", ...categories]
          .map((cat) => {
            const active = (activeCategory || "All") === cat;
            return `<a href="/blog${cat === "All" ? "" : `?category=${encodeURIComponent(cat)}`}" class="rounded-full px-4 py-2 text-xs font-bold transition ${
              active ? "bg-ink text-canvas" : "border border-stone bg-white text-ink hover:border-ink"
            }">${escapeHtml(cat)}</a>`;
          })
          .join("")}
      </div>
    </div>
  </section>

  <section class="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
    <div class="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
      ${blogs.map((b, i) => renderBlogCard(b, i)).join("")}
    </div>
  </section>`;
}

function renderBlogPostPage({ blog, relatedBlogs }) {
  let faqs = [];
  try { faqs = JSON.parse(blog.faqs || "[]"); } catch {}

  return `
  <article class="mx-auto max-w-4xl px-4 pb-16 pt-10 sm:px-6 lg:px-8">
    <nav aria-label="Breadcrumb" class="mb-6 text-xs font-semibold text-muted">
      <a href="/" class="hover:text-ink">Home</a>
      <span class="mx-1.5">/</span>
      <a href="/blog" class="hover:text-ink">Journal</a>
      <span class="mx-1.5">/</span>
      <span class="text-ink">${escapeHtml(blog.category)}</span>
    </nav>

    <header>
      <span class="inline-flex rounded-full bg-accent-soft px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-accent">${escapeHtml(blog.category)}</span>
      <h1 class="mt-4 font-display text-3xl font-black leading-[1.08] tracking-tight text-ink sm:text-5xl">${escapeHtml(blog.title)}</h1>
      <p class="mt-4 text-lg leading-relaxed text-charcoal">${escapeHtml(blog.excerpt)}</p>
      <div class="mt-6 flex flex-wrap items-center gap-4 border-y border-stone py-4 text-xs text-muted">
        <div class="flex items-center gap-2.5">
          <span class="flex h-9 w-9 items-center justify-center rounded-full bg-ink font-display text-xs font-black text-canvas">${escapeHtml((blog.author || "O")[0])}</span>
          <div>
            <p class="font-bold text-ink">${escapeHtml(blog.author)}</p>
            <p>${escapeHtml(blog.author_role)}</p>
          </div>
        </div>
        <span class="hidden sm:inline">•</span>
        <time datetime="${escapeHtml(blog.published_at)}">Published ${formatDate(blog.published_at)}</time>
        <span>•</span>
        <span>${escapeHtml(blog.reading_time)} min read</span>
      </div>
    </header>

    <figure class="my-8 overflow-hidden rounded-[2rem] border border-stone bg-surface shadow-card">
      <img
        src="${escapeHtml(blog.cover_image)}"
        alt="${escapeHtml(blog.cover_alt)}"
        width="1280"
        height="720"
        fetchpriority="high"
        class="aspect-[16/9] w-full object-cover"
      />
    </figure>

    <div class="prose-originals">${blog.content}</div>

    ${
      faqs.length
        ? `<section class="mt-14 rounded-2xl border border-stone bg-white p-6 shadow-card sm:p-8">
            <p class="text-xs font-bold uppercase tracking-[0.2em] text-accent">Quick Answers</p>
            <h2 class="mt-1 font-display text-2xl font-black text-ink">Frequently Asked Questions</h2>
            <div class="mt-5 divide-y divide-stone">
              ${faqs
                .map(
                  (f) => `
                <details class="group py-4">
                  <summary class="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-base font-bold text-ink">
                    <span>${escapeHtml(f.q)}</span>
                    <span class="text-xl text-accent transition group-open:rotate-45">+</span>
                  </summary>
                  <p class="mt-2.5 text-sm leading-relaxed text-charcoal">${escapeHtml(f.a)}</p>
                </details>`
                )
                .join("")}
            </div>
          </section>`
        : ""
    }

    <!-- CTA Banner -->
    <div class="mt-14 flex flex-col items-start justify-between gap-5 rounded-[2rem] bg-obsidian p-8 text-canvas sm:flex-row sm:items-center">
      <div>
        <p class="text-xs font-bold uppercase tracking-[0.2em] text-accent">Step Into Originals</p>
        <h2 class="mt-1 font-display text-2xl font-black text-white">Ready to feel the difference?</h2>
        <p class="mt-1 text-sm text-canvas/70">Explore our 2026 running, leather classic, and trail collections.</p>
      </div>
      <a href="/shop" class="shrink-0 rounded-full bg-accent px-7 py-3.5 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-white hover:text-ink">Shop Now →</a>
    </div>
  </article>

  ${
    relatedBlogs.length
      ? `<section class="border-t border-stone bg-surface/60 py-16">
          <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 class="font-display text-3xl font-black text-ink">More from the Journal</h2>
            <div class="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">${relatedBlogs.slice(0, 3).map((b, i) => renderBlogCard(b, i)).join("")}</div>
          </div>
        </section>`
      : ""
  }`;
}

function renderLegalPage(page) {
  const navItems = [
    { href: "/terms", label: "Terms & Conditions", key: "terms" },
    { href: "/privacy", label: "Privacy Policy", key: "privacy" },
    { href: "/cookies", label: "Cookie Policy", key: "cookies" },
    { href: "/gdpr", label: "GDPR Compliance", key: "gdpr" }
  ];

  return `
  <section class="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
    <nav aria-label="Breadcrumb" class="mb-4 text-xs font-semibold text-muted"><a href="/" class="hover:text-ink">Home</a> / <span class="text-ink">${escapeHtml(page.title)}</span></nav>
    <div class="grid gap-10 lg:grid-cols-12">
      <aside class="lg:col-span-3">
        <div class="sticky top-24 rounded-2xl border border-stone bg-white p-4 shadow-card">
          <p class="mb-3 px-2 text-xs font-bold uppercase tracking-wider text-muted">Legal &amp; Compliance</p>
          <nav class="flex flex-col gap-1">
            ${navItems
              .map(
                (item) =>
                  `<a href="${item.href}" class="rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                    item.key === page.slug
                      ? "bg-ink text-canvas"
                      : "text-ink/80 hover:bg-surface hover:text-ink"
                  }">${item.label}</a>`
              )
              .join("")}
            <button type="button" data-open-cookie-modal class="mt-2 rounded-xl border border-stone px-3 py-2.5 text-left text-xs font-bold uppercase tracking-wider text-accent hover:border-accent">
              Cookie Settings
            </button>
          </nav>
        </div>
      </aside>

      <div class="lg:col-span-9">
        <div class="rounded-[2rem] border border-stone bg-white p-6 shadow-card sm:p-10">
          <span class="inline-flex rounded-full bg-surface px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-muted">Last updated: ${escapeHtml(page.updated)}</span>
          <h1 class="mt-4 font-display text-3xl font-black text-ink sm:text-4xl">${escapeHtml(page.title)}</h1>
          <p class="mt-3 text-base text-charcoal">${escapeHtml(page.summary)}</p>
          <hr class="my-7 border-stone" />
          <div class="prose-originals">${page.html}</div>
        </div>
      </div>
    </div>
  </section>`;
}

function renderNotFoundPage() {
  return `
  <section class="mx-auto max-w-2xl px-4 py-28 text-center">
    <p class="font-mono text-sm font-bold text-accent">ERROR 404</p>
    <h1 class="mt-2 font-display text-5xl font-black text-ink sm:text-6xl">Page Not Found</h1>
    <p class="mt-4 text-base text-muted">The pair or article you were looking for stepped away. Let's get you back on track.</p>
    <div class="mt-8 flex flex-wrap justify-center gap-3">
      <a href="/" class="rounded-full bg-ink px-7 py-3.5 text-xs font-bold uppercase tracking-wider text-canvas hover:bg-accent transition">Back Home</a>
      <a href="/shop" class="rounded-full border border-ink px-7 py-3.5 text-xs font-bold uppercase tracking-wider text-ink hover:bg-surface transition">Shop Shoes</a>
    </div>
  </section>`;
}

module.exports = { renderBlogIndexPage, renderBlogPostPage, renderLegalPage, renderNotFoundPage };
