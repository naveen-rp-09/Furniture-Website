// ✅ frontend/admin/js/admin-login.js (Updated Consistent Version)

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("adminLoginForm");
  const messageBox = document.getElementById("loginMessage");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value.trim();

    messageBox.style.display = "none";
    messageBox.textContent = "";

    try {
      console.log("🟢 Attempting admin login...");

      const response = await fetch("http://localhost:5000/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();
      console.log("📩 Login response:", data);

      if (!response.ok) {
        messageBox.textContent = data.message || "Invalid credentials";
        messageBox.style.display = "block";
        return;
      }

      // ✅ Save consistent keys for admin session
      localStorage.setItem("mf_admin_token", data.token);
      localStorage.setItem("mf_admin", JSON.stringify(data.admin));

      messageBox.style.color = "green";
      messageBox.textContent = "✅ Login successful! Redirecting...";
      messageBox.style.display = "block";

      setTimeout(() => {
        window.location.href = "dashboard.html";
      }, 1000);
    } catch (error) {
      console.error("❌ Login error:", error);
      messageBox.textContent = "Server not reachable. Please try again later.";
      messageBox.style.display = "block";
    }
  });
});
