// backend/models/userModel.js
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

/**
 * User model
 * - name, email (unique), password (hashed)
 * - photo: optional avatar (store base64 or URL)
 * - role: user/admin (for future)
 * - timestamps for createdAt/updatedAt
 */

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Please provide a name"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Please provide an email"],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, "Please provide a password"],
      select: false, // exclude by default when querying
    },
    photo: {
      // can be a base64 data URL or an external URL
      type: String,
    },
    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
    },
  },
  { timestamps: true }
);

// Hash password before saving (only if modified)
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    return next();
  } catch (err) {
    return next(err);
  }
});

// Instance method: compare plaintext password with hashed one
userSchema.methods.comparePassword = async function (candidatePassword) {
  // `this.password` will be available when explicitly selected in queries
  return await bcrypt.compare(candidatePassword, this.password);
};

// Remove sensitive fields when converting to JSON
userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

const User = mongoose.model("User", userSchema);
export default User;
