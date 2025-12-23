// ========================================
// 🔐 AUTH.JS — Session, Protection, and Navbar Control
// ========================================

document.addEventListener("DOMContentLoaded", () => {
    const user = JSON.parse(localStorage.getItem("mf_user"));
    const currentPage = window.location.pathname.split("/").pop();

    const protectedPages = [
        "index.html", "cart.html", "checkout.html",
        "orders.html", "products.html", "account.html"
    ];

    const authPages = ["login.html", "signup.html"];

    // 🔒 Redirect to login if not logged in and trying to access protected page
    if (!user && protectedPages.includes(currentPage)) {
        window.location.href = "login.html";
        return;
    }

    // 🚪 Redirect to home if logged in but trying to access auth pages
    if (user && authPages.includes(currentPage)) {
        window.location.href = "index.html";
        return;
    }

    // 🧭 Build Navbar User Section
    const nav = document.querySelector(".navbar-nav.align-items-center") ||
        document.querySelector(".navbar-nav");
    if (nav && !nav.dataset.authBuilt) {
        nav.dataset.authBuilt = true;
        if (user) {
            const name = user.name || user.user?.name || "User";
            nav.insertAdjacentHTML(
                "beforeend",
                `
        <li class="nav-item ms-3">
          <span class="nav-link text-success fw-semibold">Hi, ${name} 👋</span>
        </li>
        <li class="nav-item">
          <button class="btn btn-danger btn-sm" id="logoutBtn">Logout</button>
        </li>`
            );
            const btn = document.getElementById("logoutBtn");
            if (btn) {
                btn.addEventListener("click", () => {
                    localStorage.removeItem("mf_user");
                    localStorage.removeItem("mf_cart");
                    localStorage.removeItem("mf_address");
                    window.location.href = "login.html";
                });
            }
        } else {
            nav.insertAdjacentHTML(
                "beforeend",
                `
        <li class="nav-item ms-3">
          <a class="btn btn-outline-primary btn-sm" href="login.html">Login</a>
        </li>
        <li class="nav-item">
          <a class="btn btn-primary btn-sm" href="signup.html">Signup</a>
        </li>`
            );
        }
    }

    // 🌗 Apply saved dark / light theme
    const savedTheme = localStorage.getItem("mf_theme") || "light";
    document.documentElement.setAttribute("data-theme", savedTheme);
});
