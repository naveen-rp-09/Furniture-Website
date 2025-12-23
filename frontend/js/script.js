// ==========================================
// 🛒 MyFurniture Frontend (Full-Featured, Connected to Backend)
// ==========================================

const API_BASE = "http://localhost:5000/api";
let PRODUCTS = [];
const PAGE_SIZE = 6;

// ==========================
// 🌓 THEME (Dark / Light Mode)
// ==========================
document.addEventListener("DOMContentLoaded", () => {
  const savedTheme = localStorage.getItem("mf_theme") || "light";
  document.documentElement.setAttribute("data-theme", savedTheme);

  const themeToggle = document.getElementById("themeToggle");
  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const current = document.documentElement.getAttribute("data-theme") || "light";
      const newTheme = current === "light" ? "dark" : "light";
      document.documentElement.setAttribute("data-theme", newTheme);
      localStorage.setItem("mf_theme", newTheme);
    });
  }
});

// ==========================
// 🔄 PRODUCT LOADING
// ==========================
async function loadProducts() {
  try {
    const res = await fetch(`${API_BASE}/products`);
    if (!res.ok) throw new Error("Backend not reachable");
    const data = await res.json();
    if (Array.isArray(data) && data.length) PRODUCTS = data;
    else throw new Error("No products returned");
  } catch (err) {
    console.warn("⚠️ Using fallback products:", err.message);
    PRODUCTS = [
      { id: "p1", title: "3-Seater Sofa", category: "sofa", price: 45999, rating: 4.6, img: "images/3seater.jpeg", desc: "Elegant design for modern homes" },
      { id: "p2", title: "King Size Bed", category: "beds", price: 21999, rating: 4.3, img: "images/bed1.jpeg", desc: "Solid frame with storage" },
      { id: "p3", title: "Dining Table", category: "dining", price: 18999, rating: 4.5, img: "images/dinning.jpeg", desc: "Six-seater teak wood table" },
      { id: "p4", title: "Home Decor Set", category: "decor", price: 4999, rating: 4.0, img: "images/decors.jpeg", desc: "Decorative items for your home" },
      { id: "p5", title: "Wooden Chair", category: "chairs", price: 2499, rating: 4.2, img: "images/chair.jpg", desc: "Durable wooden chair" },
      { id: "p6", title: "Table Lamp", category: "decor", price: 1299, rating: 4.1, img: "images/lamp.jpg", desc: "Soft ambient lighting" }
    ];
  } finally {
    renderFeaturedOnIndex();
  }
}

// ==========================
// 🛍️ FEATURED PRODUCTS
// ==========================
function renderFeaturedOnIndex() {
  const grid = document.getElementById("featuredGrid");
  if (!grid) return;
  grid.innerHTML = PRODUCTS
    .map(p => productCardHtml(p))
    .join("");
}

function productCardHtml(p) {
  let imgUrl = "";

  // If backend gives full URL
  if (p.img.startsWith("http")) {
    imgUrl = p.img;
  }

  // If backend sends "/uploads/filename.jpg"
  else if (p.img.startsWith("/uploads/")) {
    imgUrl = `http://localhost:5000${p.img}`;
  }

  // If backend sends just filename
  else {
    imgUrl = `http://localhost:5000/uploads/${p.img}`;
  }

  return `
  <div class="col-sm-6 col-md-4 col-lg-3">
    <div class="card h-100 shadow-sm product-card">
      <img src="${imgUrl}" alt="${p.title}" class="card-img-top">
      <div class="card-body text-center">
        <h6 class="fw-semibold">${p.title}</h6>
        <p class="text-muted small">${p.description || p.desc || ""}</p>
        <h6 class="text-success">₹${p.price.toLocaleString("en-IN")}</h6>
        <button class="btn btn-primary btn-sm mt-2" onclick="addToCart('${p._id || p.id}')">
          <i class="fa fa-cart-plus me-1"></i> Add to Cart
        </button>
      </div>
    </div>
  </div>`;
}

// =======================
// 🎁 OFFERS SECTION
// =======================
const OFFERS = [
  { id: "offer1", icon: "fa-solid fa-percent", title: "10% Off on Your First Order", desc: "Automatically applied at checkout for new customers." },
  { id: "offer2", icon: "fa-solid fa-truck-fast", title: "Free Delivery", desc: "Get free shipping on orders above ₹9,999." },
  { id: "offer3", icon: "fa-solid fa-tags", title: "Festival Sale", desc: "Extra 5% off on Sofas — Use code SOFA5." }
];

function renderOffers() {
  const container = document.getElementById("offersContainer");
  if (!container) return;
  container.innerHTML = OFFERS.map(o => `
    <div class="col-md-4 col-sm-6">
      <div class="offer-card h-100 text-center p-3 shadow-sm">
        <i class="${o.icon} fa-2x mb-2 text-warning"></i>
        <h5>${o.title}</h5>
        <p class="text-muted small">${o.desc}</p>
      </div>
    </div>
  `).join("");
}

// ==========================
// 🛒 CART FUNCTIONS
// ==========================
function getCart() {
  return JSON.parse(localStorage.getItem("mf_cart") || "[]");
}
function saveCart(cart) {
  localStorage.setItem("mf_cart", JSON.stringify(cart));
  updateCartCount();
}
function addToCart(productId) {
  const product = PRODUCTS.find(p => p._id === productId || p.id === productId);
  if (!product) {
    showToast("❌ Product not found!");
    return;
  }

  const cart = getCart();
  const existing = cart.find(item => item.id === product._id || item.id === productId);

  if (existing) {
    existing.qty++;
  } else {
    // 🖼️ Resolve image path properly
    let imageUrl =
      product.image || product.img || product.imageUrl || product.photo || "images/placeholder.png";

    // If backend sends "/uploads/filename.jpg"
    if (imageUrl.startsWith("/uploads/")) {
      imageUrl = `http://localhost:5000${imageUrl}`;
    }

    // If backend sends only filename (just in case)
    else if (!imageUrl.startsWith("http")) {
      imageUrl = `http://localhost:5000/uploads/${imageUrl}`;
    }


    cart.push({
      id: product._id || product.id,
      title: product.title,
      price: product.price,
      qty: 1,
      img: imageUrl
    });
  }

  saveCart(cart);
  showToast(`🛒 ${product.title} added to cart!`);
  updateCartCount();
}


function updateCartCount() {
  const total = getCart().reduce((s, i) => s + i.qty, 0);
  document.querySelectorAll("#cartCount").forEach(e => (e.innerText = total));
}
updateCartCount();

// ==========================
// 🔔 TOASTS + UTIL FUNCS
// ==========================
function showToast(msg) {
  const el = document.createElement("div");
  el.className = "toast text-bg-dark border-0 position-fixed show";
  el.style = "bottom:90px; right:20px; z-index:9999;";
  el.innerHTML = `<div class="d-flex"><div class="toast-body">${msg}</div>
  <button class="btn-close btn-close-white m-auto me-2" onclick="this.closest('.toast').remove()"></button></div>`;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 2500);
}
function formatPrice(n) { return n.toLocaleString("en-IN"); }

// =======================
// 👤 Dynamic Account Dropdown + Logout
// =======================
function updateNavbarUserLinks() {
  const user = JSON.parse(localStorage.getItem("mf_user"));
  const nav = document.getElementById("navUserSection");
  if (!nav) return;

  const existing = document.getElementById("navAccountDropdown");
  if (existing) existing.remove();

  if (user) {
    const li = document.createElement("li");
    li.className = "nav-item dropdown";
    li.id = "navAccountDropdown";
    li.innerHTML = `
      <a class="nav-link dropdown-toggle" href="#" id="userMenu" role="button" data-bs-toggle="dropdown">
        <i class="fa fa-user-circle me-1"></i> ${user.name.split(" ")[0] || "Account"}
      </a>
      <ul class="dropdown-menu dropdown-menu-end">
        <li><a class="dropdown-item" href="account.html"><i class="fa fa-id-card me-2"></i> My Account</a></li>
        <li><a class="dropdown-item" href="orders.html"><i class="fa fa-box me-2"></i> My Orders</a></li>
        <li><hr class="dropdown-divider"></li>
        <li><a class="dropdown-item text-danger" href="#" id="logoutLink">
          <i class="fa fa-sign-out-alt me-2"></i> Logout
        </a></li>
      </ul>
    `;
    nav.appendChild(li);

    setTimeout(() => {
      const logoutLink = document.getElementById("logoutLink");
      if (logoutLink) {
        logoutLink.addEventListener("click", (e) => {
          e.preventDefault();
          localStorage.removeItem("mf_user");
          showToast("👋 Logged out successfully!");
          setTimeout(() => (window.location.href = "login.html"), 1000);
        });
      }
    }, 200);
  }
}

// ✅ Fix navigation from dropdown
document.addEventListener("click", (e) => {
  const item = e.target.closest(".dropdown-item");
  if (item && item.getAttribute("href") && !item.classList.contains("text-danger")) {
    e.preventDefault();
    const link = item.getAttribute("href");
    if (link && !link.startsWith("#")) {
      window.location.href = link;
    }
  }
});

// ==========================
// 💳 CHECKOUT PAGE DEFAULT ADDRESS + DISCOUNT
// ==========================
function initCheckoutPage() {
  const user = JSON.parse(localStorage.getItem("mf_user"));
  const cart = getCart();
  if (!cart.length) return;

  // ✅ Load Default Address from LocalStorage
  const allAddresses = JSON.parse(localStorage.getItem("mf_addresses") || "[]");
  let userAddresses = [];
  if (user && allAddresses.length) {
    userAddresses = allAddresses.filter(a => a.ownerEmail === user.email);
  }
  const defaultAddress = userAddresses.find(a => a.isDefault);

  if (defaultAddress) {
    // Fill the checkout form automatically
    if (document.getElementById("checkoutName")) document.getElementById("checkoutName").value = defaultAddress.name;
    if (document.getElementById("checkoutPhone")) document.getElementById("checkoutPhone").value = defaultAddress.phone;
    if (document.getElementById("checkoutAddress")) document.getElementById("checkoutAddress").value = defaultAddress.address;
    if (document.getElementById("checkoutCity")) document.getElementById("checkoutCity").value = defaultAddress.city;
    if (document.getElementById("checkoutPincode")) document.getElementById("checkoutPincode").value = defaultAddress.pincode;
    showToast("📍 Using your default saved address for checkout");
  }
}

// ==========================
// 🚀 INITIALIZE EVERYTHING
// ==========================
document.addEventListener("DOMContentLoaded", () => {
  loadProducts();
  renderOffers();
  updateNavbarUserLinks();
  if (location.pathname.endsWith("checkout.html")) initCheckoutPage?.();
  if (document.getElementById("recentOrdersContainer")) loadRecentOrders?.();
  if (location.pathname.endsWith("orders.html") && typeof loadOrdersPage === "function") loadOrdersPage();
});
