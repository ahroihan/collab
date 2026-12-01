// Sidebar for WCollab
// Usage: <aside class="sidebar" data-role="any|admin"></aside>
// Admin-only links are hidden for non-admins and redirected if accessed directly.
(function () {
  const MENU = [
    { href: "dashboard.html",  icon: "🏠", label: "Dashboard" },
    { href: "books.html",      icon: "📖", label: "Books" },
    { href: "haki.html",       icon: "⚖️", label: "IP Rights (HAKI)" },
    { href: "suggestions.html",icon: "💡", label: "Suggestions" },
    { href: "profile.html",    icon: "👤", label: "My Profile" },
    { href: "users.html",      icon: "👥", label: "Users",        adminOnly: true },
    { href: "admin.html",      icon: "🛠️", label: "Admin Console", adminOnly: true },
  ];

  // Guard: if page requires admin and user isn't admin → redirect
  function guardPage(role) {
    if (role !== "admin") {
      const page = location.pathname.split("/").pop();
      const adminPages = ["users.html", "admin.html"];
      if (adminPages.includes(page)) {
        alert("Admin access required.");
        location.replace("dashboard.html");
        return false;
      }
    }
    return true;
  }

  // Render sidebar into <aside class="sidebar">
  function render(role) {
    const el = document.querySelector("aside.sidebar");
    if (!el) return;
    const page = location.pathname.split("/").pop();
    const links = MENU
      .filter(m => !m.adminOnly || role === "admin")
      .map(m => `<a href="${m.href}" class="${m.href === page ? "active" : ""}">${m.icon} ${m.label}</a>`)
      .join("");
    el.innerHTML = `
      <h1>📚 WCollab</h1>
      <nav>${links}</nav>
      <div class="logout" id="__logout">🚪 Sign Out</div>
    `;
    document.getElementById("__logout").addEventListener("click", () => {
      API.setToken(null);
      location.href = "login.html";
    });
    if (!document.querySelector(".hamburger")) {
      const btn = document.createElement("button");
      btn.className = "hamburger";
      btn.setAttribute("aria-label", "Toggle menu");
      btn.textContent = "☰";
      document.body.appendChild(btn);

      const bd = document.createElement("div");
      bd.className = "sidebar-backdrop";
      document.body.appendChild(bd);

      const close = () => {
        el.classList.remove("open");
        bd.classList.remove("show");
      };
      btn.addEventListener("click", () => {
        el.classList.toggle("open");
        bd.classList.toggle("show");
      });
      bd.addEventListener("click", close);
      el.querySelectorAll("nav a").forEach(a => a.addEventListener("click", close));
    }
  }

  // Wait for API + token ready, then render
  document.addEventListener("DOMContentLoaded", async () => {
    // if (!window.API || !API.token()) {
    //   if (!location.pathname.endsWith("login.html")) location.href = "login.html";
    //   return;
    // }
    try {
      const { user } = await API.get("/auth/me");
      if (!guardPage(user.role)) return;
      render(user.role);
      // expose role for page-specific logic
      window.CURRENT_USER = user;
    } catch (err) {
      if (err.message === "Unauthorized") location.href = "login.html";
    }
  });
})();