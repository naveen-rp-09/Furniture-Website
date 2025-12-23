import mongoose from "mongoose";

const orderItemSchema = new mongoose.Schema({
  id: { type: String }, // product id stored as plain string
  title: { type: String, required: true },
  price: { type: Number, required: true },
  qty: { type: Number, required: true },
  img: { type: String }
});

const orderSchema = new mongoose.Schema(
  {
    userEmail: { type: String },
    userName: { type: String, required: true },
    phone: { type: String, required: true },
    address: { type: String, required: true },
    city: { type: String },
    pincode: { type: String },
    payment: { type: String, required: true },

    items: {
      type: [orderItemSchema],
      required: true
    },

    total: { type: Number, required: true },

    status: {
      type: String,
      default: "Placed"
    }
  },
  { timestamps: true }
);

const Order = mongoose.model("Order", orderSchema);

export default Order;
