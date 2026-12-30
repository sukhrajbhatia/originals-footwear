(function () {
  "use strict";

  const CART_KEY = "originals_cart_v1";
  const CONSENT_KEY = "originals_cookie_consent_v1";

  /* ---------------- Utilities ---------------- */
  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function toast(message, type = "info") {
    const container = document.getElementById("toast-container");
    if (!container) return;
    const el = document.createElement("div");
    const color =
      type === "error"
        ? "bg-accent text-white"
        : type === "success"
        ? "bg-emerald-700 text-white"
        : "bg-ink text-canvas";
    el.className = `toast-item pointer-events-auto flex items-center gap-2 rounded-full px-5 py-3 text-xs font-bold shadow-editorial ${color}`;
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = "0";
      el.style.transform = "translateY(8px)";
      el.style.transition = "all 0.25s ease";
      setTimeout(() => el.remove(), 260);
    }, 3000);
  }
  window.originalsToast = toast;

  /* ---------------- Scroll Progress & Sticky Header ---------------- */
  const progressBar = document.getElementById("scroll-progress");
  const header = document.getElementById("site-header");
  function onScroll() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (progressBar && docHeight > 0) {
      progressBar.style.width = `${Math.min(100, (scrollTop / docHeight) * 100)}%`;
    }
    if (header) {
      header.classList.toggle("scrolled", scrollTop > 24);
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------------- Mobile Menu ---------------- */
  const mobileBtn = document.getElementById("mobile-menu-btn");
  const mobileMenu = document.getElementById("mobile-menu");
  if (mobileBtn && mobileMenu) {
    mobileBtn.addEventListener("click", () => mobileMenu.classList.toggle("hidden"));
  }

  /* ---------------- Scroll Reveal Animations ---------------- */
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && reveals.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    reveals.forEach((el) => observer.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("in-view"));
  }

  /* ---------------- Animated Stat Counters ---------------- */
  const counters = document.querySelectorAll("[data-count-to]");
  if ("IntersectionObserver" in window && counters.length) {
    const counterObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          counterObs.unobserve(el);
          const target = parseFloat(el.dataset.countTo || "0");
          const decimals = parseInt(el.dataset.decimals || "0", 10);
          const suffix = el.dataset.suffix || "";
          const duration = 1100;
          const start = performance.now();
          function tick(now) {
            const progress = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - progress, 3);
            el.textContent = (target * eased).toFixed(decimals) + suffix;
            if (progress < 1) requestAnimationFrame(tick);
            else el.textContent = target.toFixed(decimals) + suffix;
          }
          requestAnimationFrame(tick);
        });
      },
      { threshold: 0.5 }
    );
    counters.forEach((c) => counterObs.observe(c));
  }

  /* ---------------- 3D Tilt & Specular Sheen on Shoe Cards ---------------- */
  if (window.matchMedia("(pointer: fine)").matches && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    document.querySelectorAll(".shoe-card").forEach((card) => {
      card.addEventListener("mousemove", (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const rx = ((y / rect.height) - 0.5) * -6;
        const ry = ((x / rect.width) - 0.5) * 6;
        card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-4px)`;
        card.style.setProperty("--mx", `${x}px`);
        card.style.setProperty("--my", `${y}px`);
      });
      card.addEventListener("mouseleave", () => {
        card.style.transform = "";
      });
    });
  }

  /* ---------------- Interactive Hero Sneaker Switcher ---------------- */
  const heroSwitchBtns = document.querySelectorAll("[data-hero-switch]");
  if (heroSwitchBtns.length) {
    const stageImg = document.getElementById("hero-stage-img");
    const stageName = document.getElementById("hero-stage-name");
    const stageBadge = document.getElementById("hero-stage-badge");
    const stagePrice = document.getElementById("hero-stage-price");
    const stageLink = document.getElementById("hero-stage-link");

    heroSwitchBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        heroSwitchBtns.forEach((b) => {
          b.className = "rounded-full border border-stone bg-white px-4 py-1.5 text-xs font-bold text-charcoal transition hover:border-ink hover:text-ink";
        });
        btn.className = "rounded-full border border-ink bg-ink px-4 py-1.5 text-xs font-bold text-canvas transition";

        if (stageImg) {
          stageImg.style.opacity = "0";
          stageImg.style.transform = "scale(0.95) rotate(-5deg)";
          setTimeout(() => {
            stageImg.src = btn.dataset.img;
            stageImg.alt = btn.dataset.name;
            stageImg.style.opacity = "1";
            stageImg.style.transform = "";
          }, 180);
        }
        if (stageName) stageName.textContent = btn.dataset.name;
        if (stageBadge) stageBadge.textContent = btn.dataset.badge;
        if (stagePrice) stagePrice.textContent = btn.dataset.price;
        if (stageLink) stageLink.href = btn.dataset.href;
      });
    });
  }

  /* ---------------- Cart Management ---------------- */
  function readCart() {
    try {
      const parsed = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    renderCart();
  }
  function addToCart(item) {
    const cart = readCart();
    const existing = cart.find(
      (c) => c.id === item.id && String(c.size) === String(item.size) && c.color === item.color
    );
    if (existing) existing.qty += 1;
    else cart.push({ ...item, qty: 1 });
    saveCart(cart);
    toast(`Added ${item.name} (EU ${item.size}) to bag`, "success");
    openCart();
  }

  const cartDrawer = document.getElementById("cart-drawer");
  function openCart() {
    if (!cartDrawer) return;
    cartDrawer.classList.add("open");
    cartDrawer.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }
  function closeCart() {
    if (!cartDrawer) return;
    cartDrawer.classList.remove("open");
    cartDrawer.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  document.getElementById("open-cart-btn")?.addEventListener("click", openCart);
  document.getElementById("close-cart-btn")?.addEventListener("click", closeCart);
  cartDrawer?.addEventListener("click", (e) => {
    if (e.target === cartDrawer) closeCart();
  });

  function renderCart() {
    const cart = readCart();
    const count = cart.reduce((sum, i) => sum + Number(i.qty || 1), 0);
    const subtotal = cart.reduce((sum, i) => sum + Number(i.price) * Number(i.qty || 1), 0);
    const shipping = subtotal === 0 || subtotal >= 120 ? 0 : 12;

    const badge = document.getElementById("cart-count-badge");
    const drawerCount = document.getElementById("drawer-cart-count");
    const subtotalEl = document.getElementById("cart-subtotal-value");
    const shippingEl = document.getElementById("cart-shipping-label");
    const container = document.getElementById("cart-items-container");

    if (badge) badge.textContent = String(count);
    if (drawerCount) drawerCount.textContent = `(${count})`;
    if (subtotalEl) subtotalEl.textContent = `$${subtotal.toFixed(2)}`;
    if (shippingEl) shippingEl.textContent = shipping === 0 ? "Free" : `$${shipping.toFixed(2)}`;

    if (container) {
      if (!cart.length) {
        container.innerHTML = `
          <div class="flex h-full flex-col items-center justify-center py-16 text-center">
            <p class="font-display text-xl font-bold text-ink">Your bag is empty</p>
            <p class="mt-2 max-w-xs text-xs text-muted">Explore our running trainers, leather classics, and limited drops.</p>
            <a href="/shop" class="mt-5 rounded-full bg-ink px-6 py-3 text-xs font-bold uppercase tracking-wider text-canvas hover:bg-accent transition">Start Shopping</a>
          </div>`;
      } else {
        container.innerHTML = cart
          .map(
            (item, idx) => `
          <div class="flex gap-4 border-b border-stone py-4">
            <a href="/product/${escapeHtml(item.slug)}" class="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-surface">
              <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}" class="h-full w-full object-cover" />
            </a>
            <div class="flex flex-1 flex-col">
              <div class="flex items-start justify-between gap-2">
                <a href="/product/${escapeHtml(item.slug)}" class="font-display text-sm font-bold text-ink hover:text-accent">${escapeHtml(item.name)}</a>
                <button type="button" data-cart-remove="${idx}" aria-label="Remove item" class="text-xs text-muted hover:text-accent">✕</button>
              </div>
              <p class="text-[11px] text-muted">${escapeHtml(item.color)} · EU ${escapeHtml(item.size)}</p>
              <div class="mt-auto flex items-center justify-between pt-2">
                <div class="inline-flex items-center rounded-full border border-stone bg-white">
                  <button type="button" data-cart-qty="${idx}" data-delta="-1" class="px-2.5 py-1 text-xs font-bold hover:text-accent">−</button>
                  <span class="px-2 font-mono text-xs font-bold">${item.qty}</span>
                  <button type="button" data-cart-qty="${idx}" data-delta="1" class="px-2.5 py-1 text-xs font-bold hover:text-accent">+</button>
                </div>
                <span class="font-mono text-sm font-bold text-ink">$${(Number(item.price) * Number(item.qty)).toFixed(2)}</span>
              </div>
            </div>
          </div>`
          )
          .join("");

        container.querySelectorAll("[data-cart-remove]").forEach((btn) => {
          btn.addEventListener("click", () => {
            const c = readCart();
            c.splice(parseInt(btn.dataset.cartRemove, 10), 1);
            saveCart(c);
          });
        });
        container.querySelectorAll("[data-cart-qty]").forEach((btn) => {
          btn.addEventListener("click", () => {
            const c = readCart();
            const idx = parseInt(btn.dataset.cartQty, 10);
            const delta = parseInt(btn.dataset.delta, 10);
            if (!c[idx]) return;
            c[idx].qty += delta;
            if (c[idx].qty <= 0) c.splice(idx, 1);
            saveCart(c);
          });
        });
      }
    }

    // Also update checkout page summary if present
    const chkItems = document.getElementById("checkout-items");
    if (chkItems) {
      if (!cart.length) {
        chkItems.innerHTML = `<p class="py-4 text-xs text-muted">Your bag is empty. <a href="/shop" class="font-bold text-accent underline">Shop shoes</a></p>`;
      } else {
        chkItems.innerHTML = cart
          .map(
            (i) => `
          <div class="flex items-center justify-between gap-3 py-3">
            <div>
              <p class="font-semibold text-ink">${escapeHtml(i.qty)}× ${escapeHtml(i.name)}</p>
              <p class="text-xs text-muted">${escapeHtml(i.color)} · EU ${escapeHtml(i.size)}</p>
            </div>
            <span class="font-mono font-bold text-ink">$${(Number(i.price) * Number(i.qty)).toFixed(2)}</span>
          </div>`
          )
          .join("");
      }
      const subEl = document.getElementById("chk-subtotal");
      const shEl = document.getElementById("chk-shipping");
      const totEl = document.getElementById("chk-total");
      if (subEl) subEl.textContent = `$${subtotal.toFixed(2)}`;
      if (shEl) shEl.textContent = shipping === 0 ? "Free" : `$${shipping.toFixed(2)}`;
      if (totEl) totEl.textContent = `$${(subtotal + shipping).toFixed(2)}`;
    }
  }
  renderCart();

  // Quick add buttons on cards
  document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-quick-add]");
    if (!btn) return;
    e.preventDefault();
    e.stopPropagation();
    try {
      const data = JSON.parse(btn.dataset.quickAdd);
      addToCart(data);
    } catch {}
  });

  /* ---------------- Product Detail Page Controls ---------------- */
  const pdpAddBtn = document.getElementById("pdp-add-btn");
  if (pdpAddBtn) {
    let selectedColor = pdpAddBtn.dataset.defaultColor || "Default";
    let selectedSize = pdpAddBtn.dataset.defaultSize || "42";

    document.querySelectorAll("[data-pdp-thumb]").forEach((thumb) => {
      thumb.addEventListener("click", () => {
        const mainImg = document.getElementById("pdp-main-img");
        if (mainImg) mainImg.src = thumb.dataset.pdpThumb;
        document.querySelectorAll("[data-pdp-thumb]").forEach((t) => {
          t.classList.remove("border-ink");
          t.classList.add("border-stone");
        });
        thumb.classList.add("border-ink");
        thumb.classList.remove("border-stone");
      });
    });

    document.querySelectorAll("[data-color-pick]").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectedColor = btn.dataset.colorPick;
        const label = document.getElementById("pdp-selected-color");
        if (label) label.textContent = selectedColor;
        document.querySelectorAll("[data-color-pick]").forEach((b) => {
          b.className = "flex items-center gap-2 rounded-full border-2 border-stone bg-canvas px-3.5 py-2 text-xs font-semibold transition hover:border-ink/60";
        });
        btn.className = "flex items-center gap-2 rounded-full border-2 border-ink bg-white px-3.5 py-2 text-xs font-semibold transition";
      });
    });

    document.querySelectorAll("[data-size-pick]").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectedSize = btn.dataset.sizePick;
        document.querySelectorAll("[data-size-pick]").forEach((b) => {
          b.className = "rounded-xl border-2 border-stone bg-white py-3 font-mono text-sm font-bold text-ink transition hover:border-ink";
        });
        btn.className = "rounded-xl border-2 border-ink bg-ink py-3 font-mono text-sm font-bold text-canvas transition";
      });
    });

    pdpAddBtn.addEventListener("click", () => {
      try {
        const product = JSON.parse(pdpAddBtn.dataset.product);
        addToCart({ ...product, color: selectedColor, size: selectedSize });
      } catch {}
    });
  }

  /* ---------------- Product Review Form ---------------- */
  const reviewForm = document.getElementById("review-form");
  if (reviewForm) {
    reviewForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const productId = reviewForm.dataset.productId;
      const author = document.getElementById("rev-author").value.trim();
      const rating = Number(document.getElementById("rev-rating").value);
      const comment = document.getElementById("rev-comment").value.trim();
      try {
        const res = await fetch(`/api/products/${productId}/reviews`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ author, rating, comment })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Could not submit review");
        toast("Thanks! Your review has been published.", "success");
        const list = document.getElementById("reviews-list");
        if (list) {
          const card = document.createElement("article");
          card.className = "rounded-2xl border border-stone bg-white p-5";
          card.innerHTML = `
            <div class="flex items-center justify-between">
              <p class="font-display text-sm font-extrabold text-ink">${escapeHtml(author)}</p>
              <span class="font-mono text-xs text-accent">${"★".repeat(rating)}${"☆".repeat(5 - rating)}</span>
            </div>
            <p class="mt-2 text-sm leading-relaxed text-charcoal">${escapeHtml(comment)}</p>`;
          list.prepend(card);
        }
        reviewForm.reset();
      } catch (err) {
        toast(err.message, "error");
      }
    });
  }

  /* ---------------- Checkout Submission ---------------- */
  const checkoutForm = document.getElementById("checkout-form");
  if (checkoutForm) {
    checkoutForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const cart = readCart();
      const status = document.getElementById("checkout-status");
      if (!cart.length) {
        status.textContent = "Your bag is empty.";
        status.className = "text-sm font-semibold text-accent";
        return;
      }
      try {
        const res = await fetch("/api/orders", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            customer_name: document.getElementById("chk-name").value.trim(),
            customer_email: document.getElementById("chk-email").value.trim(),
            customer_contact: document.getElementById("chk-contact").value.trim(),
            shipping_address: document.getElementById("chk-address").value.trim(),
            payment_method: document.getElementById("chk-payment").value,
            items: cart
          })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Order failed");
        localStorage.removeItem(CART_KEY);
        renderCart();
        status.innerHTML = `Order confirmed! Reference: <strong class="font-mono">${escapeHtml(data.order_number)}</strong>. Total: <strong>$${Number(data.total).toFixed(2)}</strong>.`;
        status.className = "rounded-xl bg-emerald-50 p-4 text-sm font-semibold text-emerald-800";
        toast(`Order ${data.order_number} placed!`, "success");
        checkoutForm.querySelectorAll("input, textarea, select, button").forEach((el) => {
          if (el.id !== "checkout-status") el.disabled = true;
        });
      } catch (err) {
        status.textContent = err.message;
        status.className = "text-sm font-semibold text-accent";
      }
    });
  }

  /* ---------------- Search Command Palette ---------------- */
  const searchModal = document.getElementById("search-modal");
  const searchInput = document.getElementById("global-search-input");
  const searchResults = document.getElementById("search-results");
  function openSearch() {
    if (!searchModal) return;
    searchModal.classList.remove("hidden");
    searchModal.classList.add("flex");
    setTimeout(() => searchInput?.focus(), 40);
  }
  function closeSearch() {
    if (!searchModal) return;
    searchModal.classList.add("hidden");
    searchModal.classList.remove("flex");
  }
  document.getElementById("open-search-btn")?.addEventListener("click", openSearch);
  document.getElementById("close-search-btn")?.addEventListener("click", closeSearch);
  searchModal?.addEventListener("click", (e) => {
    if (e.target === searchModal) closeSearch();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeSearch();
      closeCart();
      closeCookieModal();
    }
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      openSearch();
    }
  });

  let searchTimer = null;
  searchInput?.addEventListener("input", () => {
    clearTimeout(searchTimer);
    const q = searchInput.value.trim();
    if (!q) return;
    searchTimer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`);
        const data = await res.json();
        const prodHtml = (data.products || [])
          .map(
            (p) => `
          <a href="/product/${escapeHtml(p.slug)}" class="flex items-center gap-3 rounded-xl px-3 py-2.5 transition hover:bg-white">
            <img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.name)}" class="h-11 w-11 rounded-lg object-cover bg-surface" />
            <div class="flex-1 min-w-0">
              <p class="truncate text-sm font-bold text-ink">${escapeHtml(p.name)}</p>
              <p class="text-[11px] text-muted">${escapeHtml(p.category)}</p>
            </div>
            <span class="font-mono text-xs font-bold text-ink">$${Number(p.price).toFixed(0)}</span>
          </a>`
          )
          .join("");
        const blogHtml = (data.blogs || [])
          .map(
            (b) => `
          <a href="/blog/${escapeHtml(b.slug)}" class="block rounded-xl px-3 py-2.5 transition hover:bg-white">
            <p class="text-[10px] font-bold uppercase tracking-wider text-accent">Journal · ${escapeHtml(b.category)}</p>
            <p class="text-sm font-semibold text-ink">${escapeHtml(b.title)}</p>
          </a>`
          )
          .join("");
        searchResults.innerHTML =
          prodHtml || blogHtml
            ? `${prodHtml ? `<p class="px-3 pt-2 text-[10px] font-bold uppercase tracking-wider text-muted">Footwear</p>${prodHtml}` : ""}
               ${blogHtml ? `<p class="px-3 pt-3 text-[10px] font-bold uppercase tracking-wider text-muted">Articles</p>${blogHtml}` : ""}`
            : `<p class="p-6 text-center text-xs text-muted">No results for "${escapeHtml(q)}".</p>`;
      } catch {}
    }, 180);
  });

  /* ---------------- Footer Newsletter ---------------- */
  const nlForm = document.getElementById("footer-newsletter-form");
  if (nlForm) {
    nlForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const email = document.getElementById("newsletter-email").value.trim();
      const msg = document.getElementById("newsletter-msg");
      try {
        const res = await fetch("/api/newsletter", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Could not subscribe");
        msg.textContent = "Welcome to Originals! You're on the drop list.";
        msg.className = "mt-2 text-xs text-emerald-400";
        nlForm.reset();
        toast("Subscribed to Originals drops!", "success");
      } catch (err) {
        msg.textContent = err.message;
        msg.className = "mt-2 text-xs text-accent";
      }
    });
  }

  /* ---------------- Contact Form ---------------- */
  const contactForm = document.getElementById("contact-form");
  if (contactForm) {
    contactForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const status = document.getElementById("contact-status");
      try {
        const res = await fetch("/api/contact", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: document.getElementById("c-name").value.trim(),
            email: document.getElementById("c-email").value.trim(),
            subject: document.getElementById("c-subject").value.trim(),
            message: document.getElementById("c-message").value.trim()
          })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Could not send message");
        status.textContent = "Message received! Our fit specialists will reply within 1 business day.";
        status.className = "text-sm font-semibold text-emerald-700";
        contactForm.reset();
        toast("Message sent!", "success");
      } catch (err) {
        status.textContent = err.message;
        status.className = "text-sm font-semibold text-accent";
      }
    });
  }

  /* ---------------- GDPR Data Subject Request Buttons ---------------- */
  const gdprExportBtn = document.getElementById("gdpr-export-btn");
  const gdprDeleteBtn = document.getElementById("gdpr-delete-btn");
  const gdprStatus = document.getElementById("gdpr-status");
  if (gdprExportBtn) {
    gdprExportBtn.addEventListener("click", async () => {
      try {
        const res = await fetch("/api/gdpr/export");
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Please sign in first to export your data.");
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "originals-my-personal-data.json";
        a.click();
        URL.revokeObjectURL(url);
        if (gdprStatus) {
          gdprStatus.textContent = "Your personal data export has been downloaded (JSON).";
          gdprStatus.className = "mt-3 text-sm font-semibold text-emerald-700";
        }
        toast("GDPR data exported", "success");
      } catch (err) {
        if (gdprStatus) {
          gdprStatus.textContent = err.message;
          gdprStatus.className = "mt-3 text-sm font-semibold text-accent";
        }
        toast(err.message, "error");
      }
    });
  }
  if (gdprDeleteBtn) {
    gdprDeleteBtn.addEventListener("click", async () => {
      if (!confirm("Permanently erase your Originals account and sign out? This cannot be undone.")) return;
      try {
        const res = await fetch("/api/gdpr/delete", { method: "DELETE" });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Please sign in first to delete your account.");
        toast("Your account has been permanently erased.", "success");
        setTimeout(() => (window.location.href = "/"), 800);
      } catch (err) {
        if (gdprStatus) {
          gdprStatus.textContent = err.message;
          gdprStatus.className = "mt-3 text-sm font-semibold text-accent";
        }
        toast(err.message, "error");
      }
    });
  }

  /* ---------------- GDPR Cookie Consent Banner & Modal ---------------- */
  const banner = document.getElementById("cookie-banner");
  const cookieModal = document.getElementById("cookie-modal");
  const prefFunc = document.getElementById("pref-functional");
  const prefAnalytics = document.getElementById("pref-analytics");
  const prefMarketing = document.getElementById("pref-marketing");

  function readConsent() {
    try {
      return JSON.parse(localStorage.getItem(CONSENT_KEY) || "null");
    } catch {
      return null;
    }
  }

  async function saveConsent(prefs) {
    const existing = readConsent();
    const consentId = existing?.consent_id || `ord-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
    const record = {
      consent_id: consentId,
      essential: true,
      functional: Boolean(prefs.functional),
      analytics: Boolean(prefs.analytics),
      marketing: Boolean(prefs.marketing),
      updated_at: new Date().toISOString()
    };
    localStorage.setItem(CONSENT_KEY, JSON.stringify(record));
    banner?.classList.add("hidden");
    closeCookieModal();
    try {
      await fetch("/api/consent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(record)
      });
    } catch {}
    toast("Cookie preferences saved", "success");
  }

  function openCookieModal() {
    const current = readConsent();
    if (prefFunc) prefFunc.checked = Boolean(current?.functional);
    if (prefAnalytics) prefAnalytics.checked = Boolean(current?.analytics);
    if (prefMarketing) prefMarketing.checked = Boolean(current?.marketing);
    cookieModal?.classList.remove("hidden");
    cookieModal?.classList.add("flex");
  }
  function closeCookieModal() {
    cookieModal?.classList.add("hidden");
    cookieModal?.classList.remove("flex");
  }

  if (!readConsent() && banner) {
    setTimeout(() => banner.classList.remove("hidden"), 700);
  }
  document.getElementById("cookie-accept-btn")?.addEventListener("click", () =>
    saveConsent({ functional: true, analytics: true, marketing: true })
  );
  document.getElementById("cookie-reject-btn")?.addEventListener("click", () =>
    saveConsent({ functional: false, analytics: false, marketing: false })
  );
  document.getElementById("cookie-customize-btn")?.addEventListener("click", openCookieModal);
  document.getElementById("close-cookie-modal")?.addEventListener("click", closeCookieModal);
  document.getElementById("cookie-save-reject")?.addEventListener("click", () =>
    saveConsent({ functional: false, analytics: false, marketing: false })
  );
  document.getElementById("cookie-save-prefs")?.addEventListener("click", () =>
    saveConsent({
      functional: prefFunc?.checked,
      analytics: prefAnalytics?.checked,
      marketing: prefMarketing?.checked
    })
  );
  cookieModal?.addEventListener("click", (e) => {
    if (e.target === cookieModal) closeCookieModal();
  });
  document.querySelectorAll("[data-open-cookie-modal]").forEach((btn) => {
    btn.addEventListener("click", openCookieModal);
  });
})();
