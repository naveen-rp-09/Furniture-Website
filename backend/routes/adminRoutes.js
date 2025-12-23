import express from "express";
import {
  registerAdmin,
  loginAdmin,
  getAdminProfile,
  getAllUsers,
  getAllOrders
} from "../controllers/adminController.js";

import { protectAdmin } from "../middleware/authMiddleware.js";

const router = express.Router();

/* Admin Authentication */
router.post("/register", registerAdmin);
router.post("/login", loginAdmin);
router.get("/profile", protectAdmin, getAdminProfile);

/* Admin Protected Routes */
router.get("/users", protectAdmin, getAllUsers);
router.get("/orders", protectAdmin, getAllOrders);

export default router;
