// backend/routes/cartRoutes.js
import express from "express";
import {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
} from "../controllers/cartController.js";

const router = express.Router();

/* ============================================================
   🛒 CART ROUTES
   ============================================================ */

// ✅ Get user cart
// Example: GET /api/cart?email=user@gmail.com
router.get("/", getCart);

// ✅ Add item to cart
// Example: POST /api/cart  { email, productId, qty }
router.post("/", addToCart);

// ✅ Update item quantity
// Example: PUT /api/cart  { email, productId, qty }
router.put("/", updateCartItem);

// ✅ Remove a single item
// Example: DELETE /api/cart/item  { email, productId }
router.delete("/item", removeCartItem);

// ✅ Clear all items
// Example: DELETE /api/cart/all  { email }
router.delete("/all", clearCart);

export default router;
