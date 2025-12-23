// backend/controllers/adminController.js
import Admin from "../models/adminModel.js";
import jwt from "jsonwebtoken";
import User from "../models/userModel.js";
import Order from "../models/orderModel.js";

// ============================================================
// 🔑 Generate JWT Token
// ============================================================
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || "secret123", {
    expiresIn: "30d",
  });
};

// ============================================================
// 🧩 Register Admin
// ============================================================
export const registerAdmin = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "All fields (name, email, password) are required." });
    }

    const existingAdmin = await Admin.findOne({ email });
    if (existingAdmin) {
      return res.status(400).json({ message: "Admin already exists with this email." });
    }

    const admin = new Admin({ name, email, password });
    const savedAdmin = await admin.save();

    res.status(201).json({
      message: "Admin registered successfully",
      admin: {
        id: savedAdmin._id,
        name: savedAdmin.name,
        email: savedAdmin.email,
        role: savedAdmin.role,
      },
      token: generateToken(savedAdmin._id),
    });
  } catch (error) {
    console.error("❌ Error registering admin:", error);
    res.status(500).json({ message: "Failed to create admin", error: error.message });
  }
};

// ============================================================
// 🔐 Login Admin
// ============================================================
export const loginAdmin = async (req, res) => {
  try {
    const { email, password } = req.body;

    const admin = await Admin.findOne({ email });

    if (!admin) {
      return res.status(404).json({ message: "Admin not found" });
    }

    const isMatch = await admin.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid password" });
    }

    res.json({
      message: "Login successful",
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
      },
      token: generateToken(admin._id),
    });
  } catch (error) {
    console.error("❌ Error logging in admin:", error);
    res.status(500).json({ message: "Server error during login", error: error.message });
  }
};

// ============================================================
// 🧠 Get Admin Profile
// ============================================================
export const getAdminProfile = async (req, res) => {
  try {
    const admin = await Admin.findById(req.admin._id).select("-password");
    if (!admin) {
      return res.status(404).json({ message: "Admin not found" });
    }
    res.json(admin);
  } catch (error) {
    console.error("❌ Error fetching admin profile:", error);
    res.status(500).json({ message: "Failed to fetch admin profile" });
  }
};

// 🟢 Get all users (admin only)
export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password");
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: "Failed to load users", error: err.message });
  }
};

// existing exports (getAllUsers...) stay here

// Get all orders (admin)
export const getAllOrders = async (req, res) => {
  try {
    // load orders newest first, include user name/email and product basic info
    const orders = await Order.find().sort({ createdAt: -1 });
    // assumes items[].product references Product

    // Optionally map to remove any large/irrelevant fields
    const out = orders.map(o => ({
      id: o._id,
      user: o.user ? { name: o.user.name, email: o.user.email } : null,
      items: o.items.map(it => ({
        productId: it.product?._id,
        title: it.product?._doc?.title || it.product?.title || it.name,
        qty: it.qty,
        price: it.price,
        img: it.product?.img || null
      })),
      total: o.total || o.orderTotal || 0,
      status: o.status || "pending",
      paymentMethod: o.paymentMethod || "",
      createdAt: o.createdAt,
      shippingAddress: o.shippingAddress || null
    }));

    res.status(200).json(out);
  } catch (err) {
    console.error("Error fetching admin orders:", err);
    res.status(500).json({ message: "Failed to fetch orders", error: err.message });
  }
};
