// backend/controllers/productAdminController.js
import Product from "../models/productModel.js";

/**
 * Helper: normalizeCategory
 * Accepts user provided category variants and maps to model enum values.
 */
function normalizeCategory(input = "") {
  if (!input) return "others";
  const c = input.toString().trim().toLowerCase();
  // common mappings
  if (c.startsWith("sofa")) return "sofa";
  if (c.startsWith("bed")) return "beds";
  if (c.startsWith("chair")) return "chairs";
  if (c.startsWith("dining")) return "dining";
  if (c.startsWith("table")) return "tables";
  if (c.startsWith("decor")) return "decor";
  if (c.startsWith("storage")) return "storage";
  return "others";
}

/* ============================
   GET ALL PRODUCTS (ADMIN)
   ============================ */
export const adminGetProducts = async (req, res) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 });
    return res.json(products);
  } catch (err) {
    console.error("adminGetProducts error:", err);
    return res.status(500).json({ message: "Server error fetching products", error: err.message });
  }
};

/* ============================
   ADD PRODUCT (with file upload)
   ============================ */
export const adminAddProduct = async (req, res) => {
  try {
    // Note: frontend might send 'name' or 'title'. Accept both for compatibility.
    const body = req.body || {};
    const title = (body.title || body.name || "").trim();
    const price = Number(body.price);
    const description = (body.description || "").trim();
    const categoryRaw = (body.category || "").trim();

    if (!title || !price || !description) {
      return res.status(400).json({ message: "Required fields missing: title, price, description" });
    }

    // handle image: prefer uploaded file, else URL from body.image
    let imageUrl = "";
    if (req.file && req.file.filename) {
      imageUrl = `/uploads/${req.file.filename}`;
    } else if (body.image && body.image.trim()) {
      imageUrl = body.image.trim();
    } else {
      // fallback placeholder
      imageUrl = "images/placeholder.png";
    }

    const product = await Product.create({
      title,
      price,
      category: normalizeCategory(categoryRaw),
      description,
      img: imageUrl,
      createdBy: body.createdBy || "admin",
      stock: body.stock ? Number(body.stock) : undefined,
    });

    return res.status(201).json({ message: "Product created", product });
  } catch (err) {
    console.error("adminAddProduct error:", err);
    // If mongoose validation error, return 400 with details
    if (err.name === "ValidationError") {
      const messages = Object.values(err.errors).map((e) => e.message);
      return res.status(400).json({ message: "Validation failed", errors: messages });
    }
    return res.status(500).json({ message: "Server error creating product", error: err.message });
  }
};

/* ============================
   DELETE PRODUCT
   ============================ */
export const adminDeleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });

    await product.remove();
    return res.json({ message: "Product deleted successfully" });
  } catch (err) {
    console.error("adminDeleteProduct error:", err);
    return res.status(500).json({ message: "Server error deleting product", error: err.message });
  }
};

/* ============================
   UPDATE PRODUCT
   ============================ */
export const adminUpdateProduct = async (req, res) => {
  try {
    const body = req.body || {};
    const title = (body.title || body.name || "").trim();
    const price = body.price !== undefined ? Number(body.price) : undefined;
    const description = body.description !== undefined ? String(body.description).trim() : undefined;
    const categoryRaw = body.category !== undefined ? String(body.category).trim() : undefined;

    let imageUrl = body.image || undefined;
    if (req.file && req.file.filename) {
      imageUrl = `/uploads/${req.file.filename}`;
    }

    // Build update object only with fields provided
    const updateObj = {};
    if (title) updateObj.title = title;
    if (!Number.isNaN(price) && price !== undefined) updateObj.price = price;
    if (description !== undefined) updateObj.description = description;
    if (categoryRaw !== undefined) updateObj.category = normalizeCategory(categoryRaw);
    if (imageUrl !== undefined) updateObj.img = imageUrl;
    if (body.stock !== undefined) updateObj.stock = Number(body.stock);
    if (body.offer !== undefined) updateObj.offer = Number(body.offer);

    const updated = await Product.findByIdAndUpdate(req.params.id, updateObj, { new: true, runValidators: true });

    if (!updated) return res.status(404).json({ message: "Product not found" });

    return res.json({ message: "Product updated", product: updated });
  } catch (err) {
    console.error("adminUpdateProduct error:", err);
    if (err.name === "ValidationError") {
      const messages = Object.values(err.errors).map((e) => e.message);
      return res.status(400).json({ message: "Validation failed", errors: messages });
    }
    return res.status(500).json({ message: "Server error updating product", error: err.message });
  }
};
