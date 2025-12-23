// backend/routes/userRoutes.js
import express from "express";
import {
  registerUser,
  loginUser,
  getUserProfile,
  updateUserProfile,
  protect,
} from "../controllers/userController.js";

const router = express.Router();

/* ==========================================================
   🧑‍💻 USER AUTH & PROFILE ROUTES
   ========================================================== */

// ✅ Register new user
// POST /api/users/register
router.post("/register", registerUser);

// ✅ Login user
// POST /api/users/login
router.post("/login", loginUser);

// ✅ Get current user's profile (Protected)
 // GET /api/users/profile
router.get("/profile", protect, getUserProfile);

// ✅ Update current user's profile (Protected)
 // PUT /api/users/profile
router.put("/profile", protect, updateUserProfile);

export default router;
