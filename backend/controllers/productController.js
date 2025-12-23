// backend/controllers/productController.js
import Product from "../models/productModel.js";

/* ============================================================
   🟢 Get All Products
   ============================================================ */
export const getProducts = async (req, res) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 });
    res.status(200).json(products);
  } catch (err) {
    console.error("❌ Error fetching products:", err);
    res.status(500).json({ message: "Failed to fetch products", error: err.message });
  }
};

/* ============================================================
   🟢 Get Single Product by ID
   ============================================================ */
export const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product)
      return res.status(404).json({ message: "Product not found" });
    res.status(200).json(product);
  } catch (err) {
    console.error("❌ Error fetching product:", err);
    res.status(500).json({ message: "Failed to fetch product", error: err.message });
  }
};

/* ============================================================
   🟢 Create a New Product (Admin)
   ============================================================ */
export const createProduct = async (req, res) => {
  try {
    const { title, description, category, price, stock, rating, img, image, offer, tags, createdBy, isFeatured } = req.body;

    if (!title || !description || !category || !price || !img) {
      return res.status(400).json({ message: "Please fill all required fields" });
    }

    const newProduct = new Product({
      title,
      description,
      desc: description,           // frontend uses desc
      category,
      price,
      stock: stock ?? 10,
      rating: rating ?? 4.0,
      img: img || image,           // FIX image saving
      offer: offer ?? 0,
      tags: tags || [],
      createdBy: createdBy || "admin",
      isFeatured: isFeatured || false,
    });


    const savedProduct = await newProduct.save();
    res.status(201).json({ message: "Product created successfully", product: savedProduct });
  } catch (err) {
    console.error("❌ Error creating product:", err);
    res.status(500).json({ message: "Failed to create product", error: err.message });
  }
};

/* ============================================================
   🟢 Update Product
   ============================================================ */
export const updateProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product)
      return res.status(404).json({ message: "Product not found" });

    Object.assign(product, req.body);
    const updated = await product.save();
    res.status(200).json({ message: "Product updated successfully", product: updated });
  } catch (err) {
    console.error("❌ Error updating product:", err);
    res.status(500).json({ message: "Failed to update product", error: err.message });
  }
};

/* ============================================================
   🟢 Delete Product
   ============================================================ */
export const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product)
      return res.status(404).json({ message: "Product not found" });

    await product.deleteOne();
    res.status(200).json({ message: "Product deleted successfully" });
  } catch (err) {
    console.error("❌ Error deleting product:", err);
    res.status(500).json({ message: "Failed to delete product", error: err.message });
  }
};
