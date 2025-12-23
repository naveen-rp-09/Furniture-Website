import mongoose from "mongoose";

/**
 * 🪑 Product Schema — MyFurniture / Pepperfry Clone
 * -------------------------------------------------
 */

const productSchema = new mongoose.Schema(
  {
    // Product Title / Name
    title: {
      type: String,
      required: [true, "Product title is required"],
      trim: true,
      maxlength: [100, "Product title cannot exceed 100 characters"],
    },

    // Product Description
    description: {
      type: String,
      required: [true, "Product description is required"],
      minlength: [10, "Description must be at least 10 characters long"],
      trim: true,
    },

    // ✔ For frontend compatibility (your UI uses: p.desc)
    desc: {
      type: String,
      trim: true,
    },

    // Product Category
    category: {
      type: String,
      required: [true, "Category is required"],
      trim: true,
      enum: ["sofa", "beds", "chairs", "decor", "dining", "storage", "tables", "others"],
      default: "others",
    },

    // Price
    price: {
      type: Number,
      required: [true, "Price is required"],
      min: [0, "Price cannot be negative"],
    },

    // Stock
    stock: {
      type: Number,
      default: 10,
      min: [0, "Stock cannot be negative"],
    },

    // Rating
    rating: {
      type: Number,
      default: 4.0,
      min: 0,
      max: 5,
    },

    // Product Image (filename or direct URL)
    img: {
      type: String,
      required: [true, "Product image is required"],
      default: "images/placeholder.png",
    },

    // Offer %
    offer: {
      type: Number,
      default: 0,
      min: [0, "Offer cannot be negative"],
      max: [100, "Offer cannot exceed 100%"],
    },

    // Tags
    tags: {
      type: [String],
      default: [],
    },

    // Created By (admin email)
    createdBy: {
      type: String,
      default: "admin",
    },

    // Featured flag
    isFeatured: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Calculated discounted price
productSchema.virtual("discountedPrice").get(function () {
  if (this.offer > 0) {
    const discount = (this.price * this.offer) / 100;
    return Math.round(this.price - discount);
  }
  return this.price;
});

productSchema.set("toJSON", { virtuals: true });
productSchema.set("toObject", { virtuals: true });

export default mongoose.model("Product", productSchema);
