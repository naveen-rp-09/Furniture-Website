// backend/models/cartModel.js
import mongoose from "mongoose";

const cartItemSchema = new mongoose.Schema(
  {
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    title: { type: String, required: true },
    price: { type: Number, required: true },
    qty: { type: Number, required: true, min: 1 },
    img: { type: String },
  },
  { _id: false }
);

const cartSchema = new mongoose.Schema(
  {
    userEmail: {
      type: String,
      required: true,
      index: true, // faster lookups per user
    },
    items: [cartItemSchema],
    total: {
      type: Number,
      default: 0,
    },
    lastUpdated: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

// 🧮 Auto-calculate total before saving
cartSchema.pre("save", function (next) {
  this.total = this.items.reduce(
    (sum, item) => sum + item.price * item.qty,
    0
  );
  this.lastUpdated = new Date();
  next();
});

export default mongoose.model("Cart", cartSchema);
