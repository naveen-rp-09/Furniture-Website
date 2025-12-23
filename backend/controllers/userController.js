// backend/controllers/userController.js
import jwt from "jsonwebtoken";
import User from "../models/userModel.js";
import bcrypt from "bcryptjs";

// Generate JWT Token
const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET || "myfurnituresecret", {
    expiresIn: "30d",
  });
};

/* ==========================================================
   🟢 REGISTER NEW USER
   ========================================================== */
export const registerUser = async (req, res) => {
  try {
    const { name, email, password, photo } = req.body;

    if (!name || !email || !password)
      return res.status(400).json({ message: "Please provide all required fields." });

    const existingUser = await User.findOne({ email });
    if (existingUser)
      return res.status(400).json({ message: "User with this email already exists." });

    const user = await User.create({ name, email, password, photo });

    res.status(201).json({
      message: "User registered successfully ✅",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        photo: user.photo || "",
        token: generateToken(user._id),
      },
    });
  } catch (error) {
    console.error("❌ Registration error:", error);
    res.status(500).json({ message: "Server error during registration", error: error.message });
  }
};

/* ==========================================================
   🟢 LOGIN USER
   ========================================================== */
export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ message: "Please provide email and password." });

    const user = await User.findOne({ email }).select("+password");
    if (!user) return res.status(404).json({ message: "User not found." });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ message: "Invalid credentials." });

    res.json({
      message: "Login successful ✅",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        photo: user.photo || "",
        token: generateToken(user._id),
      },
    });
  } catch (error) {
    console.error("❌ Login error:", error);
    res.status(500).json({ message: "Server error during login", error: error.message });
  }
};

/* ==========================================================
   🟢 GET USER PROFILE (Protected)
   ========================================================== */
export const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    res.json({
      id: user._id,
      name: user.name,
      email: user.email,
      photo: user.photo || "",
      role: user.role,
    });
  } catch (error) {
    console.error("❌ Fetch profile error:", error);
    res.status(500).json({ message: "Failed to fetch user profile", error: error.message });
  }
};

/* ==========================================================
   🟢 UPDATE USER PROFILE (Protected)
   ========================================================== */
export const updateUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    user.name = req.body.name || user.name;
    user.photo = req.body.photo || user.photo;

    // Optional: allow password change
    if (req.body.password && req.body.password.length >= 6) {
      const salt = await bcrypt.genSalt(10);
      user.password = await bcrypt.hash(req.body.password, salt);
    }

    const updatedUser = await user.save();

    res.json({
      message: "Profile updated successfully ✅",
      user: {
        id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        photo: updatedUser.photo || "",
        token: generateToken(updatedUser._id), // refresh token
      },
    });
  } catch (error) {
    console.error("❌ Update profile error:", error);
    res.status(500).json({ message: "Failed to update profile", error: error.message });
  }
};

/* ==========================================================
   🟢 AUTH MIDDLEWARE
   ========================================================== */

export const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
    try {
      token = req.headers.authorization.split(" ")[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET || "myfurnituresecret");
      req.user = await User.findById(decoded.id).select("-password");
      next();
    } catch (error) {
      console.error("❌ Token verification failed:", error);
      res.status(401).json({ message: "Not authorized, token invalid" });
    }
  } else {
    res.status(401).json({ message: "Not authorized, no token provided" });
  }
};
