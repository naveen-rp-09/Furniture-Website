// backend/routes/productAdminRoutes.js
import express from "express";
import multerUpload from "../middleware/uploadMiddleware.js";
import { protectAdmin } from "../middleware/authMiddleware.js";

import {
  adminGetProducts,
  adminAddProduct,
  adminDeleteProduct,
  adminUpdateProduct
} from "../controllers/productAdminController.js";

const router = express.Router();

// GET all products (admin)
router.get("/", protectAdmin, adminGetProducts);

// Add product with file upload
router.post("/", protectAdmin, multerUpload.single("image"), adminAddProduct);

// Delete product
router.delete("/:id", protectAdmin, adminDeleteProduct);

// Update product with image upload
router.put("/:id", protectAdmin, multerUpload.single("image"), adminUpdateProduct);

export default router;
