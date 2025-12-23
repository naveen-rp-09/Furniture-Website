// ==========================================================
// admin-add-product.js  (FINAL + CLEAN + WORKING VERSION)
// ==========================================================

document.addEventListener("DOMContentLoaded", () => {
  const API_URL = "http://localhost:5000/api/admin/products";
  const token = localStorage.getItem("adminToken");

  // Redirect if not logged in
  if (!token) {
    window.location.href = "login.html";
    return;
  }

  // Form fields
  const form = document.getElementById("addProductForm");

  const nameInput = document.getElementById("name");
  const priceInput = document.getElementById("price");
  const categoryInput = document.getElementById("category");
  const descInput = document.getElementById("description");

  const fileInput = document.getElementById("imageFile");
  const previewImage = document.getElementById("previewImage");

  // ======================================================
  // ⭐ IMAGE PREVIEW
  // ======================================================
  fileInput.addEventListener("change", () => {
    if (fileInput.files.length > 0) {
      previewImage.src = URL.createObjectURL(fileInput.files[0]);
      previewImage.classList.remove("d-none");
    } else {
      previewImage.classList.add("d-none");
    }
  });

  // ======================================================
  // ⭐ SUBMIT PRODUCT
  // ======================================================
  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    // Build FormData
    const fd = new FormData();
    fd.append("title", nameInput.value.trim());
    fd.append("price", priceInput.value.trim());
    fd.append("category", categoryInput.value.trim());
    fd.append("description", descInput.value.trim());

    // File upload
    if (fileInput.files.length > 0) {
      fd.append("image", fileInput.files[0]);  // backend expects "image"
    }

    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: fd,
      });

      const data = await res.json();

      if (!res.ok) {
        alert("Error: " + data.message);
        return;
      }

      alert("🎉 Product added successfully!");
      window.location.href = "dashboard.html";

    } catch (err) {
      console.error("Error:", err);
      alert("Failed to add product: " + err.message);
    }
  });
});
