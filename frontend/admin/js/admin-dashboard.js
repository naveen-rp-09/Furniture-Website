// ======================================================
// ✔ FIXED admin-dashboard.js (FINAL WORKING VERSION)
// ======================================================

document.addEventListener("DOMContentLoaded", () => {
  const API_URL = "http://localhost:5000/api/admin/products";
  const token = localStorage.getItem("mf_admin_token");
  const admin = JSON.parse(localStorage.getItem("mf_admin") || "null");

  const grid = document.getElementById("productGrid");
  const logoutBtn = document.getElementById("logoutBtn");
  const toastContainer = document.getElementById("toastContainer");

  // ----------------------------------------
  // 🔐 Authentication Check
  // ----------------------------------------
  if (!token || !admin || admin.role !== "admin") {
    window.location.href = "login.html";
    return;
  }

  // ----------------------------------------
  // 🔔 Toast
  // ----------------------------------------
  function showToast(message, type = "success") {
    const toast = document.createElement("div");
    toast.className = `toast align-items-center text-bg-${type} show mb-2`;
    toast.innerHTML = `
      <div class="d-flex">
        <div class="toast-body">${message}</div>
        <button class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
      </div>
    `;
    toastContainer.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
  }

  // ----------------------------------------
  // 🚪 Logout
  // ----------------------------------------
  logoutBtn.addEventListener("click", () => {
    localStorage.removeItem("mf_admin_token");
    localStorage.removeItem("mf_admin");
    showToast("Logged out", "warning");

    setTimeout(() => {
      window.location.href = "login.html";
    }, 800);
  });

  // ----------------------------------------
  // 📦 Fetch Products
  // ----------------------------------------
  async function loadProducts() {
    try {
      const res = await fetch(API_URL, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const products = await res.json();

      if (!res.ok) throw new Error(products.message);

      renderProducts(products);
    } catch (err) {
      grid.innerHTML = `
        <div class='text-danger text-center mt-5'>
          <i class='fa fa-warning fa-3x mb-2'></i>
          <h5>Failed to load products</h5>
          <p>${err.message}</p>
        </div>`;
    }
  }

  // ----------------------------------------
  // 🎨 Render Products Grid
  // ----------------------------------------
  function renderProducts(products) {
    if (!products.length) {
      grid.innerHTML = `
        <div class="text-center mt-5 text-muted">
          <i class="fa fa-box-open fa-3x mb-2"></i>
          <h5>No products found</h5>
        </div>`;
      return;
    }

    grid.innerHTML = products
      .map(
        (p) => `
      <div class="col-md-4 col-lg-3">
        <div class="product-card">
          <img src="http://localhost:5000${p.img}" alt="${p.title}">
          <h6>${p.title}</h6>
          <p class="text-muted small">${p.category}</p>
          <div class="d-flex justify-content-between align-items-center">
            <strong>₹${p.price}</strong>
            <div>
              <button class="btn btn-sm btn-outline-primary edit-btn" data-id="${p._id}">
                <i class="fa fa-pen"></i>
              </button>
              <button class="btn btn-sm btn-outline-danger delete-btn" data-id="${p._id}">
                <i class="fa fa-trash"></i>
              </button>
            </div>
          </div>
        </div>
      </div>
    `
      )
      .join("");

    document.querySelectorAll(".delete-btn").forEach((btn) =>
      btn.addEventListener("click", () => deleteProduct(btn.dataset.id))
    );
  }

  // ----------------------------------------
  // 🗑 Delete Product
  // ----------------------------------------
  async function deleteProduct(id) {
    if (!confirm("Delete this product?")) return;

    try {
      const res = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      showToast("Deleted successfully");
      loadProducts();
    } catch (err) {
      showToast(err.message, "danger");
    }
  }

  // Load on start
  loadProducts();
});
