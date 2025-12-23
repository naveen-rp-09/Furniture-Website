import mongoose from "mongoose";

const newsletterSchema = new mongoose.Schema({
  email: { type: String, unique: true, required: true }
}, { timestamps: true });

export default mongoose.model("Newsletter", newsletterSchema);
