(function () {
  "use strict";

  const container = document.getElementById("admin-panel-container");
  if (!container) return;

  function esc(s) {
    return String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  let currentTab = "products";

  document.querySelectorAll("[data-admin-tab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      currentTab = btn.dataset.adminTab;
      document.querySelectorAll("[data-admin-tab]").forEach((b) => {
        b.className = "admin-tab rounded-full border border-stone bg-white px-4 py-2 text-xs font-bold text-ink hover:border-ink";
      });
      btn.className = "admin-tab rounded-full bg-ink px-4 py-2 text-xs font-bold text-canvas";
      loadTab(currentTab);
    });
  });

  async function refreshStats() {
    try {
      const res = await fetch("/api/admin/overview");
      const data = await res.json();
      if (!res.ok) return;
      document.getElementById("stat-users").textContent = data.users;
      document.getElementById("stat-products").textContent = data.products;
      document.getElementById("stat-blogs").textContent = data.blogs;
      document.getElementById("stat-orders").innerHTML = `${data.orders} <span class="font-mono text-sm font-bold text-emerald-700">$${Number(data.revenue).toFixed(0)}</span>`;
      document.getElementById("stat-consents").textContent = data.consents;
    } catch {}
  }

  async function loadTab(tab) {
    container.innerHTML = `<div class="rounded-2xl border border-stone bg-white p-10 text-center text-sm text-muted">Loading ${esc(tab)}...</div>`;
    if (tab === "products") return renderProductsTab();
    if (tab === "blogs") return renderBlogsTab();
    if (tab === "orders") return renderOrdersTab();
    if (tab === "users") return renderUsersTab();
    if (tab === "inbox") return renderInboxTab();
    if (tab === "seo") return renderSeoTab();
  }

  /* ---------------- Products Tab ---------------- */
  async function renderProductsTab() {
    const res = await fetch("/api/admin/products");
    const products = await res.json();
    container.innerHTML = `
      <div class="grid gap-6 lg:grid-cols-12">
        <form id="admin-product-form" class="h-fit space-y-3 rounded-2xl border border-stone bg-white p-5 shadow-card lg:col-span-4">
          <h2 class="font-display text-lg font-extrabold text-ink">Add New Shoe</h2>
          <input name="name" required placeholder="Shoe Name (e.g. Stride Volt 02)" class="w-full rounded-xl border border-stone bg-canvas px-3.5 py-2.5 text-sm" />
          <div class="grid grid-cols-2 gap-2">
            <select name="category" class="rounded-xl border border-stone bg-canvas px-3 py-2.5 text-sm">
              <option>Running</option><option>Classics</option><option>Lifestyle</option><option>High-Tops</option><option>Trail</option><option>Limited</option>
            </select>
            <input name="sku" required placeholder="SKU (ORG-009)" class="rounded-xl border border-stone bg-canvas px-3 py-2.5 text-sm" />
          </div>
          <div class="grid grid-cols-2 gap-2">
            <input name="price" type="number" step="0.01" required placeholder="Price ($)" class="rounded-xl border border-stone bg-canvas px-3 py-2.5 text-sm" />
            <input name="stock" type="number" required value="30" placeholder="Stock" class="rounded-xl border border-stone bg-canvas px-3 py-2.5 text-sm" />
          </div>
          <select name="image" class="w-full rounded-xl border border-stone bg-canvas px-3 py-2.5 text-sm">
            <option value="/images/hero-sneaker.jpg">Image: Flagship Hero</option>
            <option value="/images/shoe-runner.jpg">Image: Knit Runner</option>
            <option value="/images/shoe-leather.jpg">Image: White Leather</option>
            <option value="/images/shoe-sprint.jpg">Image: Carbon Sprint</option>
            <option value="/images/shoe-hightop.jpg">Image: Retro High-Top</option>
            <option value="/images/shoe-lifestyle.jpg">Image: Dune Lifestyle</option>
            <option value="/images/shoe-trail.jpg">Image: Terra Trail</option>
            <option value="/images/shoe-court.jpg">Image: Court '84</option>
          </select>
          <input name="badge" placeholder="Badge (New / Limited Drop / Eco)" class="w-full rounded-xl border border-stone bg-canvas px-3.5 py-2.5 text-sm" />
          <textarea name="short_desc" required rows="2" placeholder="Short SEO summary" class="w-full rounded-xl border border-stone bg-canvas px-3.5 py-2.5 text-sm"></textarea>
          <textarea name="description" required rows="3" placeholder="Full product description" class="w-full rounded-xl border border-stone bg-canvas px-3.5 py-2.5 text-sm"></textarea>
          <label class="flex items-center gap-2 text-xs font-semibold"><input type="checkbox" name="featured" checked class="accent-accent" /> Feature on Homepage</label>
          <button type="submit" class="w-full rounded-full bg-ink py-3 text-xs font-bold uppercase tracking-wider text-canvas hover:bg-accent transition">Save Product</button>
        </form>

        <div class="overflow-x-auto rounded-2xl border border-stone bg-white shadow-card lg:col-span-8">
          <table class="w-full text-left text-xs">
            <thead class="bg-surface uppercase tracking-wider text-muted">
              <tr><th class="p-3.5">Shoe</th><th class="p-3.5">Category</th><th class="p-3.5">Price</th><th class="p-3.5">Stock</th><th class="p-3.5 text-right">Actions</th></tr>
            </thead>
            <tbody class="divide-y divide-stone/70">
              ${products
                .map(
                  (p) => `
                <tr>
                  <td class="p-3.5">
                    <div class="flex items-center gap-3">
                      <img src="${esc(p.image)}" alt="" class="h-10 w-10 rounded-lg object-cover bg-surface" />
                      <div>
                        <a href="/product/${esc(p.slug)}" target="_blank" class="font-bold text-ink hover:text-accent">${esc(p.name)}</a>
                        <p class="font-mono text-[10px] text-muted">${esc(p.sku)}</p>
                      </div>
                    </div>
                  </td>
                  <td class="p-3.5">${esc(p.category)}</td>
                  <td class="p-3.5 font-mono font-bold">$${Number(p.price).toFixed(0)}</td>
                  <td class="p-3.5 font-mono">${p.stock}</td>
                  <td class="p-3.5 text-right">
                    <button type="button" data-del-product="${p.id}" class="rounded-full bg-accent-soft px-3 py-1 font-bold text-accent hover:bg-accent hover:text-white transition">Delete</button>
                  </td>
                </tr>`
                )
                .join("")}
            </tbody>
          </table>
        </div>
      </div>`;

    document.getElementById("admin-product-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const payload = {
        name: fd.get("name"),
        category: fd.get("category"),
        sku: fd.get("sku"),
        price: Number(fd.get("price")),
        stock: Number(fd.get("stock")),
        image: fd.get("image"),
        badge: fd.get("badge"),
        short_desc: fd.get("short_desc"),
        description: fd.get("description"),
        featured: fd.get("featured") === "on" ? 1 : 0
      };
      const r = await fetch("/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await r.json();
      if (!r.ok) return window.originalsToast?.(data.error || "Error", "error");
      window.originalsToast?.("Shoe added to catalog!", "success");
      refreshStats();
      renderProductsTab();
    });

    container.querySelectorAll("[data-del-product]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        if (!confirm("Delete this product?")) return;
        await fetch(`/api/admin/products/${btn.dataset.delProduct}`, { method: "DELETE" });
        window.originalsToast?.("Product removed", "success");
        refreshStats();
        renderProductsTab();
      });
    });
  }

  /* ---------------- SEO Blogs Tab ---------------- */
  async function renderBlogsTab() {
    const res = await fetch("/api/admin/blogs");
    const blogs = await res.json();
    container.innerHTML = `
      <div class="grid gap-6 lg:grid-cols-12">
        <form id="admin-blog-form" class="h-fit space-y-3 rounded-2xl border border-stone bg-white p-5 shadow-card lg:col-span-5">
          <h2 class="font-display text-lg font-extrabold text-ink">Publish SEO Article</h2>
          <input name="title" required placeholder="Article H1 Title" class="w-full rounded-xl border border-stone bg-canvas px-3.5 py-2.5 text-sm" />
          <input name="meta_title" required placeholder="Meta Title (50–60 chars)" class="w-full rounded-xl border border-stone bg-canvas px-3.5 py-2.5 text-sm" />
          <textarea name="meta_description" required rows="2" placeholder="Meta Description (140–160 chars)" class="w-full rounded-xl border border-stone bg-canvas px-3.5 py-2.5 text-sm"></textarea>
          <input name="meta_keywords" required placeholder="Comma-separated SEO keywords" class="w-full rounded-xl border border-stone bg-canvas px-3.5 py-2.5 text-sm" />
          <div class="grid grid-cols-2 gap-2">
            <select name="category" class="rounded-xl border border-stone bg-canvas px-3 py-2.5 text-sm">
              <option>Performance</option><option>Care & Craft</option><option>Style</option><option>Sustainability</option><option>Guides</option><option>Heritage</option>
            </select>
            <input name="reading_time" type="number" value="6" min="1" class="rounded-xl border border-stone bg-canvas px-3 py-2.5 text-sm" />
          </div>
          <select name="cover_image" class="w-full rounded-xl border border-stone bg-canvas px-3 py-2.5 text-sm">
            <option value="/images/blog-running.jpg">Cover: Track Running</option>
            <option value="/images/blog-care.jpg">Cover: Sneaker Care</option>
            <option value="/images/blog-streetwear.jpg">Cover: Streetwear Style</option>
            <option value="/images/blog-eco.jpg">Cover: Eco Materials</option>
            <option value="/images/brand-craft.jpg">Cover: Craft Atelier</option>
            <option value="/images/hero-sneaker.jpg">Cover: Flagship Hero</option>
          </select>
          <textarea name="excerpt" required rows="2" placeholder="Card excerpt summary" class="w-full rounded-xl border border-stone bg-canvas px-3.5 py-2.5 text-sm"></textarea>
          <textarea name="content" required rows="4" placeholder="HTML content (<p>, <h2>, <ul>...)" class="w-full rounded-xl border border-stone bg-canvas px-3.5 py-2.5 font-mono text-xs"></textarea>
          <button type="submit" class="w-full rounded-full bg-ink py-3 text-xs font-bold uppercase tracking-wider text-canvas hover:bg-accent transition">Publish Article</button>
        </form>

        <div class="space-y-3 lg:col-span-7">
          ${blogs
            .map(
              (b) => `
            <article class="flex items-start justify-between gap-4 rounded-2xl border border-stone bg-white p-4 shadow-card">
              <div class="flex gap-3.5">
                <img src="${esc(b.cover_image)}" alt="" class="h-16 w-24 shrink-0 rounded-xl object-cover bg-surface" />
                <div>
                  <span class="text-[10px] font-bold uppercase tracking-wider text-accent">${esc(b.category)} · ${b.reading_time} min</span>
                  <h3 class="font-display text-sm font-extrabold text-ink"><a href="/blog/${esc(b.slug)}" target="_blank" class="hover:text-accent">${esc(b.title)}</a></h3>
                  <p class="mt-1 line-clamp-1 text-[11px] text-muted">Meta: ${esc(b.meta_title)}</p>
                  <p class="line-clamp-1 text-[11px] text-muted">Keywords: ${esc(b.meta_keywords)}</p>
                </div>
              </div>
              <button type="button" data-del-blog="${b.id}" class="shrink-0 rounded-full bg-accent-soft px-3 py-1 text-xs font-bold text-accent hover:bg-accent hover:text-white transition">Delete</button>
            </article>`
            )
            .join("")}
        </div>
      </div>`;

    document.getElementById("admin-blog-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const r = await fetch("/api/admin/blogs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(fd.entries()))
      });
      const data = await r.json();
      if (!r.ok) return window.originalsToast?.(data.error || "Error", "error");
      window.originalsToast?.("Blog article published & added to sitemap.xml!", "success");
      refreshStats();
      renderBlogsTab();
    });

    container.querySelectorAll("[data-del-blog]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        if (!confirm("Delete this blog post?")) return;
        await fetch(`/api/admin/blogs/${btn.dataset.delBlog}`, { method: "DELETE" });
        window.originalsToast?.("Blog deleted", "success");
        refreshStats();
        renderBlogsTab();
      });
    });
  }

  /* ---------------- Orders Tab ---------------- */
  async function renderOrdersTab() {
    const res = await fetch("/api/admin/orders");
    const orders = await res.json();
    if (!orders.length) {
      container.innerHTML = `<div class="rounded-2xl border border-stone bg-white p-10 text-center text-sm text-muted">No orders placed yet.</div>`;
      return;
    }
    container.innerHTML = `
      <div class="overflow-x-auto rounded-2xl border border-stone bg-white shadow-card">
        <table class="w-full text-left text-xs">
          <thead class="bg-surface uppercase tracking-wider text-muted">
            <tr><th class="p-3.5">Order</th><th class="p-3.5">Customer</th><th class="p-3.5">Total</th><th class="p-3.5">Payment</th><th class="p-3.5">Status</th></tr>
          </thead>
          <tbody class="divide-y divide-stone/70">
            ${orders
              .map(
                (o) => `
              <tr>
                <td class="p-3.5 font-mono font-bold text-ink">${esc(o.order_number)}<br><span class="text-[10px] font-normal text-muted">${esc((o.created_at || "").slice(0, 10))}</span></td>
                <td class="p-3.5"><strong>${esc(o.customer_name)}</strong><br><span class="text-muted">${esc(o.customer_email)}</span></td>
                <td class="p-3.5 font-mono font-bold">$${Number(o.total).toFixed(2)}</td>
                <td class="p-3.5 text-muted">${esc(o.payment_method)}</td>
                <td class="p-3.5">
                  <select data-order-status="${o.id}" class="rounded-full border border-stone bg-canvas px-3 py-1 font-bold text-ink">
                    ${["Pending", "Confirmed", "Shipped", "Delivered", "Cancelled"]
                      .map((st) => `<option ${o.status === st ? "selected" : ""}>${st}</option>`)
                      .join("")}
                  </select>
                </td>
              </tr>`
              )
              .join("")}
          </tbody>
        </table>
      </div>`;

    container.querySelectorAll("[data-order-status]").forEach((sel) => {
      sel.addEventListener("change", async () => {
        await fetch(`/api/admin/orders/${sel.dataset.orderStatus}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: sel.value })
        });
        window.originalsToast?.(`Order updated to ${sel.value}`, "success");
      });
    });
  }

  /* ---------------- Users Tab ---------------- */
  async function renderUsersTab() {
    const res = await fetch("/api/admin/users");
    const users = await res.json();
    container.innerHTML = `
      <div class="overflow-x-auto rounded-2xl border border-stone bg-white shadow-card">
        <table class="w-full text-left text-xs">
          <thead class="bg-surface uppercase tracking-wider text-muted">
            <tr><th class="p-3.5">Name</th><th class="p-3.5">Email</th><th class="p-3.5">Contact</th><th class="p-3.5">Address</th><th class="p-3.5">Role</th><th class="p-3.5">Joined</th></tr>
          </thead>
          <tbody class="divide-y divide-stone/70">
            ${users
              .map(
                (u) => `
              <tr>
                <td class="p-3.5 font-bold text-ink">${esc(u.name)}</td>
                <td class="p-3.5">${esc(u.email)}</td>
                <td class="p-3.5 font-mono">${esc(u.contact)}</td>
                <td class="p-3.5 max-w-xs truncate text-muted">${esc(u.address)}</td>
                <td class="p-3.5"><span class="rounded-full px-2.5 py-0.5 font-bold uppercase ${u.role === "admin" ? "bg-accent text-white" : "bg-surface text-ink"}">${esc(u.role)}</span></td>
                <td class="p-3.5 text-muted">${esc((u.created_at || "").slice(0, 10))}</td>
              </tr>`
              )
              .join("")}
          </tbody>
        </table>
      </div>`;
  }

  /* ---------------- Contacts, Newsletter & Consents Tab ---------------- */
  async function renderInboxTab() {
    const res = await fetch("/api/admin/inbox");
    const data = await res.json();
    container.innerHTML = `
      <div class="grid gap-6 lg:grid-cols-2">
        <div class="rounded-2xl border border-stone bg-white p-5 shadow-card">
          <h2 class="font-display text-lg font-extrabold text-ink">Contact Inquiries (${data.contacts.length})</h2>
          <div class="mt-4 space-y-3">
            ${data.contacts.length
              ? data.contacts
                  .map(
                    (c) => `<div class="rounded-xl border border-stone bg-canvas p-3.5 text-xs">
                      <p class="font-bold text-ink">${esc(c.subject)} <span class="font-normal text-muted">— ${esc(c.name)} (${esc(c.email)})</span></p>
                      <p class="mt-1 text-charcoal">${esc(c.message)}</p>
                    </div>`
                  )
                  .join("")
              : `<p class="text-xs text-muted">No messages yet.</p>`}
          </div>
        </div>
        <div class="space-y-6">
          <div class="rounded-2xl border border-stone bg-white p-5 shadow-card">
            <h2 class="font-display text-lg font-extrabold text-ink">Newsletter (${data.newsletter.length})</h2>
            <ul class="mt-3 space-y-1.5 text-xs font-mono text-charcoal">
              ${data.newsletter.map((n) => `<li>${esc(n.email)}</li>`).join("")}
            </ul>
          </div>
          <div class="rounded-2xl border border-stone bg-white p-5 shadow-card">
            <h2 class="font-display text-lg font-extrabold text-ink">Recent GDPR Cookie Consents (${data.consents.length})</h2>
            <div class="mt-3 space-y-2 text-[11px]">
              ${data.consents
                .slice(0, 10)
                .map(
                  (c) => `<div class="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-canvas px-3 py-2">
                    <span class="font-mono text-muted">${esc(c.consent_id)}</span>
                    <span>Func:${c.functional ? "✓" : "✕"} · Anly:${c.analytics ? "✓" : "✕"} · Mkt:${c.marketing ? "✓" : "✕"}</span>
                  </div>`
                )
                .join("") || `<p class="text-muted">No consent records yet.</p>`}
            </div>
          </div>
        </div>
      </div>`;
  }

  /* ---------------- Live SEO Health Audit ---------------- */
  async function renderSeoTab() {
    const res = await fetch("/api/admin/seo-audit");
    const audit = await res.json();
    container.innerHTML = `
      <div class="rounded-2xl border border-stone bg-white p-6 shadow-card">
        <div class="flex flex-wrap items-center justify-between gap-4 border-b border-stone pb-4">
          <div>
            <h2 class="font-display text-2xl font-black text-ink">Google &amp; Bing SEO Health Audit</h2>
            <p class="text-xs text-muted">Live verification across routes, schemas, legal pages, sitemap, and robots.txt.</p>
          </div>
          <span class="rounded-full bg-emerald-100 px-4 py-1.5 font-mono text-xs font-bold text-emerald-800">SCORE: ${audit.score}% PASS</span>
        </div>
        <div class="mt-5 grid gap-3 sm:grid-cols-2">
          ${audit.checks
            .map(
              (ck) => `
            <div class="flex items-start gap-3 rounded-xl border border-stone bg-canvas p-4">
              <span class="flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${ck.ok ? "bg-emerald-600" : "bg-accent"} text-xs font-bold text-white">${ck.ok ? "✓" : "!"}</span>
              <div>
                <p class="text-sm font-bold text-ink">${esc(ck.label)}</p>
                <p class="mt-0.5 text-xs text-muted">${esc(ck.detail)}</p>
              </div>
            </div>`
            )
            .join("")}
        </div>
      </div>`;
  }

  loadTab(currentTab);
})();
