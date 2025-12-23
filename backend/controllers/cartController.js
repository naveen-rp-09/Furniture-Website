// backend/controllers/cartController.js
import Cart from "../models/cartModel.js";
import Product from "../models/productModel.js";

/* ============================================================
   🟢 GET USER CART
   ============================================================ */
export const getCart = async (req, res) => {
  try {
    const { email } = req.query;

    if (!email)
      return res.status(400).json({ message: "User email is required" });

    const cart = await Cart.findOne({ userEmail: email }).populate("items.productId");

    if (!cart) {
      return res.json({ message: "Cart is empty", items: [], total: 0 });
    }

    res.status(200).json(cart);
  } catch (err) {
    console.error("❌ Error fetching cart:", err);
    res.status(500).json({ message: "Failed to fetch cart", error: err.message });
  }
};

/* ============================================================
   🟢 ADD OR UPDATE CART ITEM
   ============================================================ */
export const addToCart = async (req, res) => {
  try {
    const { email, productId, qty } = req.body;

    if (!email || !productId || !qty)
      return res.status(400).json({ message: "Missing required fields" });

    const product = await Product.findById(productId);
    if (!product)
      return res.status(404).json({ message: "Product not found" });

    // Find or create cart for the user
    let cart = await Cart.findOne({ userEmail: email });
    if (!cart) {
      cart = new Cart({ userEmail: email, items: [] });
    }

    // Check if product exists in the cart
    const existingItem = cart.items.find(
      (item) => item.productId.toString() === productId
    );

    if (existingItem) {
      existingItem.qty += qty;
    } else {
      cart.items.push({
        productId: product._id,
        title: product.title,
        price: product.price,
        qty,
        img: product.img,
      });
    }

    await cart.save();
    res.status(200).json({ message: "Cart updated successfully", cart });
  } catch (err) {
    console.error("❌ Error adding to cart:", err);
    res.status(500).json({ message: "Failed to add to cart", error: err.message });
  }
};

/* ============================================================
   🟢 UPDATE CART ITEM QUANTITY
   ============================================================ */
export const updateCartItem = async (req, res) => {
  try {
    const { email, productId, qty } = req.body;

    if (!email || !productId || qty === undefined)
      return res.status(400).json({ message: "Missing required fields" });

    const cart = await Cart.findOne({ userEmail: email });
    if (!cart) return res.status(404).json({ message: "Cart not found" });

    const item = cart.items.find(
      (item) => item.productId.toString() === productId
    );

    if (!item) return res.status(404).json({ message: "Item not found in cart" });

    if (qty <= 0) {
      cart.items = cart.items.filter(
        (item) => item.productId.toString() !== productId
      );
    } else {
      item.qty = qty;
    }

    await cart.save();
    res.status(200).json({ message: "Cart item updated", cart });
  } catch (err) {
    console.error("❌ Error updating cart:", err);
    res.status(500).json({ message: "Failed to update cart", error: err.message });
  }
};

/* ============================================================
   🟢 REMOVE ITEM FROM CART
   ============================================================ */
export const removeCartItem = async (req, res) => {
  try {
    const { email, productId } = req.body;

    if (!email || !productId)
      return res.status(400).json({ message: "Missing required fields" });

    const cart = await Cart.findOne({ userEmail: email });
    if (!cart) return res.status(404).json({ message: "Cart not found" });

    cart.items = cart.items.filter(
      (item) => item.productId.toString() !== productId
    );

    await cart.save();
    res.status(200).json({ message: "Item removed", cart });
  } catch (err) {
    console.error("❌ Error removing item from cart:", err);
    res.status(500).json({ message: "Failed to remove item", error: err.message });
  }
};

/* ============================================================
   🟢 CLEAR CART
   ============================================================ */
export const clearCart = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: "User email is required" });

    const cart = await Cart.findOne({ userEmail: email });
    if (!cart) return res.status(404).json({ message: "Cart not found" });

    cart.items = [];
    cart.total = 0;
    await cart.save();

    res.status(200).json({ message: "Cart cleared", cart });
  } catch (err) {
    console.error("❌ Error clearing cart:", err);
    res.status(500).json({ message: "Failed to clear cart", error: err.message });
  }
};
