// backend/models/addressModel.js
import mongoose from "mongoose";

/**
 * 🏠 Address Model
 * ------------------------------------------------------------
 * Stores user addresses with "isDefault" flag.
 * Each user can have multiple addresses, one marked as default.
 * Linked to User via userId and userEmail for easy lookup.
 */

const addressSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    userEmail: {
      type: String,
      required: true,
      lowercase: true,
    },
    name: {
      type: String,
      required: [true, "Name is required for address."],
    },
    phone: {
      type: String,
      required: [true, "Phone number is required."],
      match: [/^[0-9]{10}$/, "Invalid phone number format."],
    },
    address: {
      type: String,
      required: [true, "Address field is required."],
    },
    city: {
      type: String,
      required: [true, "City is required."],
    },
    state: {
      type: String,
      required: [true, "State is required."],
    },
    pincode: {
      type: String,
      required: [true, "Pincode is required."],
      match: [/^[0-9]{6}$/, "Invalid pincode format."],
    },
    landmark: {
      type: String,
      default: "",
    },
    tag: {
      type: String,
      enum: ["Home", "Work", "Other"],
      default: "Home",
    },
    isDefault: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

// ✅ Middleware — ensure only one default per user
addressSchema.pre("save", async function (next) {
  if (this.isDefault) {
    await this.constructor.updateMany(
      { userId: this.userId, _id: { $ne: this._id } },
      { $set: { isDefault: false } }
    );
  }
  next();
});

const Address = mongoose.model("Address", addressSchema);
export default Address;
