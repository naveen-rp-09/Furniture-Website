// backend/routes/productRoutes.js
import express from "express";
import {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct
} from "../controllers/productController.js";

const router = express.Router();

/* ============================================================
   🛍️ PRODUCT ROUTES (frontend / public)
   ============================================================ */

// Get all products
router.get("/", getProducts);

// Get single product by ID
router.get("/:id", getProductById);

// Create a new product (not typically public; protected in admin routes)
router.post("/", createProduct);

// Update product
router.put("/:id", updateProduct);

// Delete product
router.delete("/:id", deleteProduct);

export default router;
