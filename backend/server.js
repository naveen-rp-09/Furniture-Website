// backend/server.js
import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import fetch from "node-fetch";
import connectDB from "./config/db.js";
import path from "path";
import { fileURLToPath } from "url";


// ✅ Import Routes (User + Admin)

import Admin from "./models/adminModel.js";
import productRoutes from "./routes/productRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import addressRoutes from "./routes/addressRoutes.js";
import cartRoutes from "./routes/cartRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import contactRoutes from "./routes/contactRoutes.js";
import newsletterRoutes from "./routes/newsletterRoutes.js";

// 🆕 Admin-specific routes
import adminRoutes from "./routes/adminRoutes.js";  // ✅ NOT ../routes
import productAdminRoutes from "./routes/productAdminRoutes.js"; // For admin product management
import adminControllerRoutes from "./routes/adminRoutes.js";

dotenv.config();

// ✅ Connect to MongoDB
await connectDB();

// ✅ Initialize Express App
const app = express();

// ✅ Middleware
app.use(express.json());

// Serve uploaded images to frontend
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// ✅ CORS Configuration
app.use(
  cors({
    origin: [
      "http://127.0.0.1:8080",
      "http://localhost:8080",
      "http://127.0.0.1:5500",
      "http://localhost:3000"
    ],
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
  })
);

// ===============================================================
// 🟢 ROUTES REGISTRATION
// ===============================================================

// 🧾 Public & User Routes
app.use("/api/products", productRoutes);
app.use("/api/users", userRoutes);
app.use("/api/address", addressRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/contact", contactRoutes);
app.use("/api/newsletter", newsletterRoutes);

// 👑 Admin Routes
app.use("/api/admin", adminRoutes);                 // Admin login, register, profile
app.use("/api/admin/products", productAdminRoutes); // Add, list, update, delete products
app.use("/api/admin", adminControllerRoutes);

// ===============================================================
// 🧪 Default Health Check Route
// ===============================================================
app.get("/", (req, res) => {
  res.send("✅ MyFurniture backend is running successfully with Admin Panel!");
});

// ===============================================================
// 📩 SMS Notification via Fast2SMS
// ===============================================================
app.post("/send-sms", async (req, res) => {
  const { message, number } = req.body;
  if (!message)
    return res.status(400).json({ msg: "Message content required" });

  try {
    const response = await fetch("https://www.fast2sms.com/dev/bulkV2", {
      method: "POST",
      headers: {
        authorization: process.env.FAST2SMS_API_KEY,
      },
      body: new URLSearchParams({
        message,
        route: "q",
        numbers: number || "7708055843", // Default test number
      }),
    });

    const data = await response.json();
    console.log("📨 FAST2SMS RESPONSE →", data);

    if (data.return === true) {
      res.json({ msg: "✅ Message sent successfully" });
    } else {
      res.json({ msg: "❌ SMS sending failed", info: data });
    }
  } catch (error) {
    console.error("❌ SMS Error:", error);
    res.json({ msg: "SMS sending failed", error });
  }
});

// ===============================================================
// 🚨 Global Error Handler
// ===============================================================
app.use((err, req, res, next) => {
  console.error("🔥 Server Error:", err.stack);
  res
    .status(500)
    .json({ message: "Internal Server Error", error: err.message });
});

// ===============================================================
// 🚀 Start Server
// ===============================================================
const PORT = process.env.PORT || 5000;

// ============================
// 🚀 Create admin automatically
// ============================
app.get("/create-admin", async (req, res) => {
  try {
    const admin = await Admin.create({
      name: "Super Admin",
      email: "admin@gmail.com",
      password: "admin123",
      role: "admin",
    });

    res.json({
      message: "Admin created successfully",
      admin,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.listen(PORT, () =>
  console.log(`🚀 Server running successfully on http://localhost:${PORT}`)
);
