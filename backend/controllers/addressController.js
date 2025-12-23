// backend/controllers/addressController.js
import Address from "../models/addressModel.js";

/* ============================================================
   🟢 Add a New Address
   ============================================================ */
export const addAddress = async (req, res) => {
  try {
    const { userId, userEmail, name, phone, address, city, state, pincode, landmark, tag, isDefault } = req.body;

    if (!userId || !userEmail || !name || !phone || !address || !city || !state || !pincode) {
      return res.status(400).json({ message: "All required fields must be provided." });
    }

    // If this address is marked as default, unset all others for same user
    if (isDefault) {
      await Address.updateMany({ userId }, { $set: { isDefault: false } });
    }

    const newAddress = new Address({
      userId,
      userEmail,
      name,
      phone,
      address,
      city,
      state,
      pincode,
      landmark,
      tag,
      isDefault: !!isDefault,
    });

    const created = await newAddress.save();
    res.status(201).json(created);
  } catch (err) {
    console.error("❌ Error creating address:", err);
    res.status(500).json({ message: "Failed to create address", error: err.message });
  }
};

/* ============================================================
   🟡 Get All Addresses for a User
   ============================================================ */
export const getAddresses = async (req, res) => {
  try {
    const { userId, email } = req.query;

    const filter = {};
    if (userId) filter.userId = userId;
    if (email) filter.userEmail = email;

    const addresses = await Address.find(filter).sort({ isDefault: -1, createdAt: -1 });
    res.json(addresses);
  } catch (err) {
    console.error("❌ Error fetching addresses:", err);
    res.status(500).json({ message: "Failed to fetch addresses", error: err.message });
  }
};

/* ============================================================
   🟠 Update an Existing Address
   ============================================================ */
export const updateAddress = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, phone, address, city, state, pincode, landmark, tag, isDefault } = req.body;

    const existing = await Address.findById(id);
    if (!existing) return res.status(404).json({ message: "Address not found" });

    // If new one set as default → unset others
    if (isDefault) {
      await Address.updateMany({ userId: existing.userId }, { $set: { isDefault: false } });
    }

    existing.name = name;
    existing.phone = phone;
    existing.address = address;
    existing.city = city;
    existing.state = state;
    existing.pincode = pincode;
    existing.landmark = landmark;
    existing.tag = tag;
    existing.isDefault = !!isDefault;

    const updated = await existing.save();
    res.json(updated);
  } catch (err) {
    console.error("❌ Error updating address:", err);
    res.status(500).json({ message: "Failed to update address", error: err.message });
  }
};

/* ============================================================
   🔵 Set a Default Address by ID
   ============================================================ */
export const setDefaultAddress = async (req, res) => {
  try {
    const { id } = req.params;
    const addr = await Address.findById(id);
    if (!addr) return res.status(404).json({ message: "Address not found" });

    // unset all other defaults
    await Address.updateMany({ userId: addr.userId }, { $set: { isDefault: false } });

    addr.isDefault = true;
    await addr.save();
    res.json({ message: "Default address updated successfully" });
  } catch (err) {
    console.error("❌ Error setting default address:", err);
    res.status(500).json({ message: "Failed to set default address", error: err.message });
  }
};

/* ============================================================
   🔴 Delete Address
   ============================================================ */
export const deleteAddress = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Address.findByIdAndDelete(id);
    if (!deleted) return res.status(404).json({ message: "Address not found" });
    res.json({ message: "Address deleted successfully" });
  } catch (err) {
    console.error("❌ Error deleting address:", err);
    res.status(500).json({ message: "Failed to delete address", error: err.message });
  }
};
