// ==========================================================
// ✔ admin-edit-product.js (FULL WORKING VERSION)
// ==========================================================

document.addEventListener("DOMContentLoaded", () => {
  const API_URL = "http://localhost:5000/api/admin/products";
  const token = localStorage.getItem("mf_admin_token");

  if (!token) {
    window.location.href = "login.html";
    return;
  }

  const params = new URLSearchParams(window.location.search);
  const productId = params.get("id");

  if (!productId) {
    alert("Invalid product ID");
    window.location.href = "dashboard.html";
    return;
  }

  const titleInput = document.getElementById("title");
  const priceInput = document.getElementById("price");
  const categoryInput = document.getElementById("category");
  const descInput = document.getElementById("description");
  const currentImage = document.getElementById("currentImage");
  const newImage = document.getElementById("newImage");
  const previewImage = document.getElementById("previewImage");
  const form = document.getElementById("editProductForm");

  // ----------------------------------------
  // ⭐ Preview new image
  // ----------------------------------------
  newImage.addEventListener("change", () => {
    if (newImage.files.length > 0) {
      previewImage.src = URL.createObjectURL(newImage.files[0]);
      previewImage.classList.remove("d-none");
    }
  });

  // ----------------------------------------
  // 📌 Fetch existing product details
  // ----------------------------------------
  async function loadProduct() {
    try {
      const res = await fetch(`${API_URL}/${productId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const p = await res.json();
      if (!res.ok) throw new Error(p.message);

      titleInput.value = p.title;
      priceInput.value = p.price;
      categoryInput.value = p.category;
      descInput.value = p.description;
      currentImage.src = `http://localhost:5000${p.img}`;
    } catch (err) {
      alert("Failed to load product");
      window.location.href = "dashboard.html";
    }
  }

  loadProduct();

  // ----------------------------------------
  // 📌 Submit update
  // ----------------------------------------
  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const fd = new FormData();
    fd.append("title", titleInput.value.trim());
    fd.append("price", priceInput.value.trim());
    fd.append("category", categoryInput.value.trim());
    fd.append("description", descInput.value.trim());

    if (newImage.files.length > 0) {
      fd.append("image", newImage.files[0]);
    }

    try {
      const res = await fetch(`${API_URL}/${productId}`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: fd,
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      alert("Product updated successfully!");
      window.location.href = "dashboard.html";
    } catch (err) {
      alert("Error updating: " + err.message);
    }
  });
});
