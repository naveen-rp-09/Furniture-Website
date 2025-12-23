import mongoose from "mongoose";
import dotenv from "dotenv";
import Product from "./models/productModel.js";
import connectDB from "./config/db.js";

dotenv.config();
await connectDB();

const sampleProducts = [
    {
        title: "Luxury Sofa Set",
        description: "A comfortable 3-seater modern sofa for your living room.",
        price: 25000,
        image: "/uploads/sofa1.jpg",
        category: "sofa",   // ✅ Only the value!
        stock: 15
    },
    {
        title: "King Size Bed",
        description: "Elegant wooden king size bed with storage.",
        price: 45000,
        image: "/uploads/bed1.jpg",
        category: "bed",   // ✅ Only the value!
        stock: 10
    },
    {
        title: "Dining Table Set",
        description: "6-seater dining table made of premium teak wood.",
        price: 38000,
        image: "/uploads/dining1.jpg",
        category: "dining",   // ✅ Only the value!
        stock: 8
    }
];





const importData = async () => {
    try {
        await Product.deleteMany();
        await Product.insertMany(sampleProducts);
        console.log("✅ Sample products added!");
        process.exit();
    } catch (error) {
        console.error("❌ Error inserting sample products:", error);
        process.exit(1);
    }
};

importData();
