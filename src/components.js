const { escapeHtml } = require("./seo");

function renderProductCard(product, idx = 0) {
  let colors = [];
  try { colors = JSON.parse(product.colors || "[]"); } catch { colors = []; }
  const delayClass = `delay-${(idx % 4) + 1}`;
  const hasSale = Number(product.compare_price) > Number(product.price);
  return `
  <article class="shoe-card reveal ${delayClass} group relative flex flex-col overflow-hidden rounded-2xl border border-stone/80 bg-white">
    <div class="card-sheen"></div>
    <a href="/product/${escapeHtml(product.slug)}" class="relative block aspect-square overflow-hidden bg-surface">
      <img
        src="${escapeHtml(product.image)}"
        alt="${escapeHtml(product.name)} — ${escapeHtml(product.category)} sneaker by Originals"
        width="640"
        height="640"
        loading="lazy"
        decoding="async"
        class="shoe-img h-full w-full object-cover object-center"
      />
      ${product.badge ? `<span class="absolute left-3 top-3 z-10 rounded-full ${product.badge === 'Limited Drop' ? 'bg-accent text-white' : 'bg-ink text-canvas'} px-3 py-1 text-[11px] font-bold uppercase tracking-wider shadow-sm">${escapeHtml(product.badge)}</span>` : ""}
      ${hasSale ? `<span class="absolute right-3 top-3 z-10 rounded-full bg-white/95 px-2.5 py-1 font-mono text-[11px] font-bold text-accent backdrop-blur">-${Math.round((1 - product.price / product.compare_price) * 100)}%</span>` : ""}
      <div class="quick-actions absolute inset-x-3 bottom-3 z-10 flex gap-2">
        <button
          type="button"
          data-quick-add='${escapeHtml(JSON.stringify({ id: product.id, name: product.name, slug: product.slug, price: product.price, image: product.image, size: "42", color: colors[0]?.name || "Default" }))}'
          class="flex-1 rounded-full bg-ink/95 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-canvas backdrop-blur transition hover:bg-accent"
        >
          + Quick Add (EU 42)
        </button>
      </div>
    </a>
    <div class="flex flex-1 flex-col p-4 sm:p-5">
      <div class="mb-1.5 flex items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-wider text-muted">
        <span>${escapeHtml(product.category)}</span>
        <span class="flex items-center gap-1 font-mono text-ink">
          <svg class="h-3.5 w-3.5 fill-accent text-accent" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.957a1 1 0 00.95.69h4.162c.969 0 1.371 1.24.588 1.81l-3.368 2.448a1 1 0 00-.364 1.118l1.286 3.957c.3.921-.755 1.688-1.54 1.118l-3.368-2.448a1 1 0 00-1.175 0l-3.368 2.448c-.784.57-1.838-.197-1.539-1.118l1.285-3.957a1 1 0 00-.364-1.118L2.075 9.384c-.783-.57-.38-1.81.588-1.81h4.162a1 1 0 00.95-.69l1.286-3.957z"/></svg>
          ${Number(product.rating || 4.8).toFixed(1)}
        </span>
      </div>
      <h3 class="font-display text-lg font-bold leading-snug text-ink">
        <a href="/product/${escapeHtml(product.slug)}" class="transition hover:text-accent">${escapeHtml(product.name)}</a>
      </h3>
      <p class="mt-1 line-clamp-2 text-xs leading-relaxed text-muted">${escapeHtml(product.short_desc)}</p>
      <div class="mt-auto flex items-center justify-between gap-2 pt-4">
        <div class="flex items-baseline gap-2">
          <span class="font-mono text-base font-bold text-ink">$${Number(product.price).toFixed(0)}</span>
          ${hasSale ? `<span class="font-mono text-xs text-muted line-through">$${Number(product.compare_price).toFixed(0)}</span>` : ""}
        </div>
        <div class="flex items-center gap-1.5" aria-label="Available colorways">
          ${colors.slice(0, 3).map((c) => `<span title="${escapeHtml(c.name)}" class="h-3.5 w-3.5 rounded-full border border-ink/20 shadow-inner" style="background:${escapeHtml(c.hex)}"></span>`).join("")}
        </div>
      </div>
    </div>
  </article>`;
}

function renderBlogCard(blog, idx = 0) {
  const delayClass = `delay-${(idx % 3) + 1}`;
  return `
  <article class="reveal ${delayClass} group flex flex-col overflow-hidden rounded-2xl border border-stone/80 bg-white transition duration-300 hover:-translate-y-1.5 hover:shadow-editorial">
    <a href="/blog/${escapeHtml(blog.slug)}" class="relative block aspect-[16/10] overflow-hidden bg-surface">
      <img
        src="${escapeHtml(blog.cover_image)}"
        alt="${escapeHtml(blog.cover_alt)}"
        width="800"
        height="500"
        loading="lazy"
        decoding="async"
        class="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-105"
      />
      <span class="absolute left-3.5 top-3.5 rounded-full bg-white/95 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-ink backdrop-blur">${escapeHtml(blog.category)}</span>
    </a>
    <div class="flex flex-1 flex-col p-5 sm:p-6">
      <div class="mb-2.5 flex items-center gap-2 text-xs text-muted">
        <time datetime="${escapeHtml(blog.published_at)}">${formatDate(blog.published_at)}</time>
        <span aria-hidden="true">•</span>
        <span>${escapeHtml(blog.reading_time)} min read</span>
      </div>
      <h3 class="font-display text-xl font-bold leading-snug text-ink">
        <a href="/blog/${escapeHtml(blog.slug)}" class="transition group-hover:text-accent">${escapeHtml(blog.title)}</a>
      </h3>
      <p class="mt-2.5 line-clamp-2 text-sm leading-relaxed text-muted">${escapeHtml(blog.excerpt)}</p>
      <div class="mt-auto pt-5">
        <a href="/blog/${escapeHtml(blog.slug)}" class="link-underline text-xs font-bold uppercase tracking-wider text-ink group-hover:text-accent">
          Read Article
          <svg class="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M5 12h14m-6-6 6 6-6 6"/></svg>
        </a>
      </div>
    </div>
  </article>`;
}

function formatDate(dateStr) {
  if (!dateStr) return "";
  const d = new Date(`${dateStr.slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" });
}

module.exports = { renderProductCard, renderBlogCard, formatDate };
