// backend/routes/addressRoutes.js
import express from "express";
import {
  addAddress,
  getAddresses,
  updateAddress,
  deleteAddress,
  setDefaultAddress,
} from "../controllers/addressController.js";

const router = express.Router();

/* ============================================================
   📦 ADDRESS ROUTES
   ============================================================ */

// ✅ Get all addresses for the logged-in user (by userId or email)
router.get("/", getAddresses);

// ✅ Add a new address
router.post("/", addAddress);

// ✅ Update an existing address
router.put("/:id", updateAddress);

// ✅ Set a specific address as default
router.put("/:id/default", setDefaultAddress);

// ✅ Delete an address
router.delete("/:id", deleteAddress);

export default router;
