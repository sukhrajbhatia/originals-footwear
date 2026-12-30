(function () {
  "use strict";

  const loginForm = document.getElementById("login-form");
  if (loginForm) {
    loginForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const errBox = document.getElementById("login-error");
      errBox.classList.add("hidden");
      try {
        const res = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: document.getElementById("login-email").value.trim(),
            password: document.getElementById("login-password").value
          })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Invalid credentials");
        window.originalsToast?.(`Welcome back, ${data.user.name}!`, "success");
        setTimeout(() => {
          window.location.href = data.user.role === "admin" ? "/admin" : "/profile";
        }, 350);
      } catch (err) {
        errBox.textContent = err.message;
        errBox.classList.remove("hidden");
      }
    });
  }

  const registerForm = document.getElementById("register-form");
  if (registerForm) {
    registerForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const errBox = document.getElementById("register-error");
      errBox.classList.add("hidden");
      try {
        const res = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: document.getElementById("reg-name").value.trim(),
            email: document.getElementById("reg-email").value.trim(),
            contact: document.getElementById("reg-contact").value.trim(),
            address: document.getElementById("reg-address").value.trim(),
            password: document.getElementById("reg-password").value
          })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Registration failed");
        window.originalsToast?.("Account created! Redirecting...", "success");
        setTimeout(() => (window.location.href = "/profile"), 400);
      } catch (err) {
        errBox.textContent = err.message;
        errBox.classList.remove("hidden");
      }
    });
  }

  const profileForm = document.getElementById("profile-form");
  if (profileForm) {
    profileForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const status = document.getElementById("profile-status");
      try {
        const res = await fetch("/api/auth/profile", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: document.getElementById("prof-name").value.trim(),
            contact: document.getElementById("prof-contact").value.trim(),
            address: document.getElementById("prof-address").value.trim()
          })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Update failed");
        status.textContent = "Profile updated successfully.";
        status.className = "text-xs font-semibold text-emerald-700";
        window.originalsToast?.("Profile saved", "success");
      } catch (err) {
        status.textContent = err.message;
        status.className = "text-xs font-semibold text-accent";
      }
    });
  }

  const logoutBtn = document.getElementById("logout-btn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", async () => {
      await fetch("/api/auth/logout", { method: "POST" });
      window.location.href = "/";
    });
  }
})();
