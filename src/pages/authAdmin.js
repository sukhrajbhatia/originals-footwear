const { escapeHtml } = require("../seo");

function renderLoginPage() {
  return `
  <section class="mx-auto max-w-md px-4 py-20 sm:px-6">
    <div class="rounded-[2rem] border border-stone bg-white p-7 shadow-editorial sm:p-9">
      <div class="text-center">
        <img src="/images/favicon.svg" alt="Originals" class="mx-auto h-12 w-12" />
        <h1 class="mt-4 font-display text-3xl font-black text-ink">Welcome Back</h1>
        <p class="mt-1.5 text-sm text-muted">Sign in with your email and password.</p>
      </div>
      <form id="login-form" class="mt-7 space-y-4">
        <div>
          <label for="login-email" class="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted">Email Address</label>
          <input id="login-email" name="email" type="email" required autocomplete="email" placeholder="you@example.com" class="w-full rounded-xl border border-stone bg-canvas px-4 py-3 text-sm focus:border-ink focus:outline-none" />
        </div>
        <div>
          <label for="login-password" class="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted">Password</label>
          <input id="login-password" name="password" type="password" required autocomplete="current-password" placeholder="••••••••" class="w-full rounded-xl border border-stone bg-canvas px-4 py-3 text-sm focus:border-ink focus:outline-none" />
        </div>
        <button type="submit" class="btn-magnetic w-full rounded-full bg-ink py-3.5 text-xs font-bold uppercase tracking-[0.18em] text-canvas">Sign In</button>
        <p id="login-error" class="hidden rounded-xl bg-accent-soft px-4 py-2.5 text-xs font-semibold text-accent"></p>
      </form>
      <p class="mt-6 text-center text-xs text-muted">
        New to Originals? <a href="/register" class="font-bold text-ink underline underline-offset-2 hover:text-accent">Create an account</a>
      </p>
    </div>
  </section>`;
}

function renderRegisterPage() {
  return `
  <section class="mx-auto max-w-lg px-4 py-16 sm:px-6">
    <div class="rounded-[2rem] border border-stone bg-white p-7 shadow-editorial sm:p-9">
      <div class="text-center">
        <img src="/images/favicon.svg" alt="Originals" class="mx-auto h-12 w-12" />
        <h1 class="mt-4 font-display text-3xl font-black text-ink">Join Originals</h1>
        <p class="mt-1.5 text-sm text-muted">Create your account for faster checkout, order tracking, and member drops.</p>
      </div>
      <form id="register-form" class="mt-7 space-y-4">
        <div>
          <label for="reg-name" class="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted">Full Name</label>
          <input id="reg-name" name="name" type="text" required placeholder="Your full name" class="w-full rounded-xl border border-stone bg-canvas px-4 py-3 text-sm focus:border-ink focus:outline-none" />
        </div>
        <div class="grid gap-4 sm:grid-cols-2">
          <div>
            <label for="reg-email" class="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted">Email</label>
            <input id="reg-email" name="email" type="email" required placeholder="you@example.com" class="w-full rounded-xl border border-stone bg-canvas px-4 py-3 text-sm focus:border-ink focus:outline-none" />
          </div>
          <div>
            <label for="reg-contact" class="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted">Contact Number</label>
            <input id="reg-contact" name="contact" type="tel" required placeholder="+91 98765 43210" class="w-full rounded-xl border border-stone bg-canvas px-4 py-3 text-sm focus:border-ink focus:outline-none" />
          </div>
        </div>
        <div>
          <label for="reg-address" class="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted">Address</label>
          <textarea id="reg-address" name="address" required rows="2" placeholder="Street, city, state, postal code" class="w-full rounded-xl border border-stone bg-canvas px-4 py-3 text-sm focus:border-ink focus:outline-none"></textarea>
        </div>
        <div>
          <label for="reg-password" class="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted">Password</label>
          <input id="reg-password" name="password" type="password" required minlength="6" placeholder="Minimum 6 characters" class="w-full rounded-xl border border-stone bg-canvas px-4 py-3 text-sm focus:border-ink focus:outline-none" />
          <p class="mt-1 text-[11px] text-muted">Stored hashed with SHA-1 in SQLite as specified.</p>
        </div>
        <label class="flex items-start gap-2.5 text-xs text-charcoal">
          <input id="reg-consent" type="checkbox" required class="mt-0.5 h-4 w-4 accent-accent" />
          <span>I agree to the <a href="/terms" class="font-semibold text-accent underline">Terms &amp; Conditions</a> and <a href="/privacy" class="font-semibold text-accent underline">Privacy Policy</a> (GDPR).</span>
        </label>
        <button type="submit" class="btn-magnetic w-full rounded-full bg-ink py-3.5 text-xs font-bold uppercase tracking-[0.18em] text-canvas">Create Account</button>
        <p id="register-error" class="hidden rounded-xl bg-accent-soft px-4 py-2.5 text-xs font-semibold text-accent"></p>
      </form>
      <p class="mt-6 text-center text-xs text-muted">
        Already have an account? <a href="/login" class="font-bold text-ink underline underline-offset-2 hover:text-accent">Sign in</a>
      </p>
    </div>
  </section>`;
}

function renderProfilePage({ user, orders }) {
  return `
  <section class="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
    <div class="flex flex-wrap items-center justify-between gap-4 border-b border-stone pb-6">
      <div>
        <p class="text-xs font-bold uppercase tracking-[0.2em] text-accent">${user.role === "admin" ? "Administrator Account" : "Member Profile"}</p>
        <h1 class="mt-1 font-display text-3xl font-black text-ink sm:text-4xl">Hello, ${escapeHtml(user.name)}</h1>
      </div>
      <div class="flex flex-wrap gap-2.5">
        ${user.role === "admin" ? `<a href="/admin" class="rounded-full bg-accent px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-ink transition">Open Admin Console</a>` : ""}
        <button type="button" id="logout-btn" class="rounded-full border border-ink px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-ink hover:bg-ink hover:text-canvas transition">Sign Out</button>
      </div>
    </div>

    <div class="mt-8 grid gap-8 lg:grid-cols-12">
      <div class="lg:col-span-5">
        <form id="profile-form" class="space-y-4 rounded-2xl border border-stone bg-white p-6 shadow-card">
          <h2 class="font-display text-lg font-extrabold text-ink">Account Details</h2>
          <div>
            <label for="prof-name" class="mb-1 block text-xs font-bold uppercase tracking-wider text-muted">Name</label>
            <input id="prof-name" type="text" required value="${escapeHtml(user.name)}" class="w-full rounded-xl border border-stone bg-canvas px-4 py-2.5 text-sm focus:border-ink focus:outline-none" />
          </div>
          <div>
            <label class="mb-1 block text-xs font-bold uppercase tracking-wider text-muted">Email</label>
            <input type="email" disabled value="${escapeHtml(user.email)}" class="w-full rounded-xl border border-stone bg-surface px-4 py-2.5 text-sm text-muted" />
          </div>
          <div>
            <label for="prof-contact" class="mb-1 block text-xs font-bold uppercase tracking-wider text-muted">Contact</label>
            <input id="prof-contact" type="tel" required value="${escapeHtml(user.contact)}" class="w-full rounded-xl border border-stone bg-canvas px-4 py-2.5 text-sm focus:border-ink focus:outline-none" />
          </div>
          <div>
            <label for="prof-address" class="mb-1 block text-xs font-bold uppercase tracking-wider text-muted">Address</label>
            <textarea id="prof-address" rows="3" required class="w-full rounded-xl border border-stone bg-canvas px-4 py-2.5 text-sm focus:border-ink focus:outline-none">${escapeHtml(user.address)}</textarea>
          </div>
          <button type="submit" class="w-full rounded-full bg-ink py-3 text-xs font-bold uppercase tracking-wider text-canvas hover:bg-accent transition">Save Changes</button>
          <p id="profile-status" class="text-xs font-semibold"></p>
        </form>

        <div class="mt-4 rounded-2xl border border-stone bg-surface/80 p-5 text-xs text-charcoal">
          <p class="font-bold text-ink">GDPR Privacy Controls</p>
          <p class="mt-1">Want to download your account data or erase your account permanently?</p>
          <a href="/gdpr" class="mt-2 inline-block font-bold text-accent underline">Open GDPR Compliance Hub →</a>
        </div>
      </div>

      <div class="lg:col-span-7">
        <div class="rounded-2xl border border-stone bg-white p-6 shadow-card">
          <h2 class="font-display text-lg font-extrabold text-ink">Order History</h2>
          ${
            orders.length
              ? `<div class="mt-4 space-y-4">
                  ${orders
                    .map((o) => {
                      let items = [];
                      try { items = JSON.parse(o.items_json || "[]"); } catch {}
                      return `
                    <div class="rounded-xl border border-stone bg-canvas p-4">
                      <div class="flex flex-wrap items-center justify-between gap-2">
                        <span class="font-mono text-xs font-bold text-ink">${escapeHtml(o.order_number)}</span>
                        <span class="rounded-full bg-white px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-accent">${escapeHtml(o.status)}</span>
                      </div>
                      <ul class="mt-2.5 space-y-1 text-xs text-charcoal">
                        ${items.map((it) => `<li>${escapeHtml(it.qty)}× ${escapeHtml(it.name)} (EU ${escapeHtml(it.size)}) — $${(Number(it.price) * Number(it.qty)).toFixed(2)}</li>`).join("")}
                      </ul>
                      <div class="mt-3 flex items-center justify-between border-t border-stone pt-2 text-xs">
                        <span class="text-muted">${escapeHtml((o.created_at || "").slice(0, 10))}</span>
                        <span class="font-mono font-bold text-ink">Total: $${Number(o.total).toFixed(2)}</span>
                      </div>
                    </div>`;
                    })
                    .join("")}
                </div>`
              : `<div class="mt-6 rounded-xl border border-dashed border-stone p-8 text-center">
                  <p class="text-sm text-muted">You haven't placed an order yet.</p>
                  <a href="/shop" class="mt-4 inline-flex rounded-full bg-ink px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-canvas hover:bg-accent">Browse Footwear</a>
                </div>`
          }
        </div>
      </div>
    </div>
  </section>`;
}

function renderAdminDashboard({ user, stats }) {
  return `
  <section class="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
    <div class="flex flex-wrap items-center justify-between gap-4 border-b border-stone pb-6">
      <div>
        <span class="inline-flex items-center gap-2 rounded-full bg-accent-soft px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-accent">
          <span class="h-2 w-2 rounded-full bg-accent"></span> Admin Command Center
        </span>
        <h1 class="mt-2 font-display text-3xl font-black text-ink sm:text-4xl">Originals Studio Console</h1>
        <p class="mt-1 text-xs text-muted">Signed in as ${escapeHtml(user.email)}</p>
      </div>
      <div class="flex flex-wrap gap-2">
        <a href="/sitemap.xml" target="_blank" class="rounded-full border border-stone bg-white px-4 py-2 text-xs font-bold text-ink hover:border-ink">Sitemap.xml ↗</a>
        <a href="/robots.txt" target="_blank" class="rounded-full border border-stone bg-white px-4 py-2 text-xs font-bold text-ink hover:border-ink">robots.txt ↗</a>
        <button type="button" id="logout-btn" class="rounded-full bg-ink px-5 py-2 text-xs font-bold text-canvas hover:bg-accent transition">Sign Out</button>
      </div>
    </div>

    <!-- KPI Cards -->
    <div class="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
      <div class="rounded-2xl border border-stone bg-white p-5 shadow-card">
        <p class="text-[11px] font-bold uppercase tracking-wider text-muted">Registered Users</p>
        <p id="stat-users" class="mt-2 font-display text-3xl font-black text-ink">${stats.users}</p>
      </div>
      <div class="rounded-2xl border border-stone bg-white p-5 shadow-card">
        <p class="text-[11px] font-bold uppercase tracking-wider text-muted">Shoe Products</p>
        <p id="stat-products" class="mt-2 font-display text-3xl font-black text-ink">${stats.products}</p>
      </div>
      <div class="rounded-2xl border border-stone bg-white p-5 shadow-card">
        <p class="text-[11px] font-bold uppercase tracking-wider text-muted">SEO Blog Posts</p>
        <p id="stat-blogs" class="mt-2 font-display text-3xl font-black text-accent">${stats.blogs}</p>
      </div>
      <div class="rounded-2xl border border-stone bg-white p-5 shadow-card">
        <p class="text-[11px] font-bold uppercase tracking-wider text-muted">Orders / Revenue</p>
        <p id="stat-orders" class="mt-2 font-display text-3xl font-black text-ink">${stats.orders} <span class="font-mono text-sm font-bold text-emerald-700">$${Number(stats.revenue).toFixed(0)}</span></p>
      </div>
      <div class="rounded-2xl border border-stone bg-white p-5 shadow-card">
        <p class="text-[11px] font-bold uppercase tracking-wider text-muted">Cookie Consents</p>
        <p id="stat-consents" class="mt-2 font-display text-3xl font-black text-ink">${stats.consents}</p>
      </div>
    </div>

    <!-- Admin Tabs -->
    <div class="mt-8 flex flex-wrap gap-2 border-b border-stone pb-3">
      <button type="button" data-admin-tab="products" class="admin-tab rounded-full bg-ink px-4 py-2 text-xs font-bold text-canvas">Products</button>
      <button type="button" data-admin-tab="blogs" class="admin-tab rounded-full border border-stone bg-white px-4 py-2 text-xs font-bold text-ink hover:border-ink">SEO Blogs</button>
      <button type="button" data-admin-tab="orders" class="admin-tab rounded-full border border-stone bg-white px-4 py-2 text-xs font-bold text-ink hover:border-ink">Orders</button>
      <button type="button" data-admin-tab="users" class="admin-tab rounded-full border border-stone bg-white px-4 py-2 text-xs font-bold text-ink hover:border-ink">Users</button>
      <button type="button" data-admin-tab="inbox" class="admin-tab rounded-full border border-stone bg-white px-4 py-2 text-xs font-bold text-ink hover:border-ink">Contacts &amp; Consents</button>
      <button type="button" data-admin-tab="seo" class="admin-tab rounded-full border border-stone bg-white px-4 py-2 text-xs font-bold text-ink hover:border-ink">SEO Health Audit</button>
    </div>

    <div id="admin-panel-container" class="mt-6">
      <div class="rounded-2xl border border-stone bg-white p-10 text-center text-sm text-muted">Loading admin workspace...</div>
    </div>
  </section>`;
}

module.exports = { renderLoginPage, renderRegisterPage, renderProfilePage, renderAdminDashboard };
