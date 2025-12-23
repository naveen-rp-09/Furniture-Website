import Order from "../models/orderModel.js";

/* ============================================================
   🟢 CREATE NEW ORDER
   ============================================================ */
export const createOrder = async (req, res) => {
  try {
    const {
      name,
      email,   // frontend sends this
      phone,
      address,
      city,
      pincode,
      payment,
      items,
      total
    } = req.body;

    if (!email)
      return res.status(400).json({ message: "User email missing in request" });

    const cleanedItems = items.map(i => ({
      id: i.id,
      title: i.title,
      price: Number(i.price),
      qty: Number(i.qty),
      img: i.img
    }));

    const computedTotal = cleanedItems.reduce(
      (sum, i) => sum + i.price * i.qty,
      0
    );

    const newOrder = new Order({
      userEmail: email,     // ✅ FIX → always store correct user email
      userName: name,
      phone,
      address,
      city,
      pincode,
      payment,
      items: cleanedItems,
      total: total || computedTotal,
      status: "Placed"
    });

    const saved = await newOrder.save();

    res.status(201).json({
      message: "Order created successfully",
      order: saved
    });

  } catch (err) {
    console.error("❌ Error creating order:", err);
    res.status(500).json({ message: "Failed to create order", error: err.message });
  }
};




/* ============================================================
   🟢 GET ORDERS (User or Admin)
   - User: filtered by email or phone
   - Admin: no filter → returns all orders
   ============================================================ */
export const getOrders = async (req, res) => {
  try {
    const { email, phone } = req.query;

    let filter = {};

    // If email or phone passed → user order page
    if (email) filter.userEmail = email;
    if (phone) filter.phone = phone;

    // 🔥 If no filter, admin is requesting → return ALL orders
    const orders = await Order.find(filter).sort({ createdAt: -1 });

    res.status(200).json(orders);
  } catch (err) {
    console.error("❌ Error fetching orders:", err);
    res.status(500).json({
      message: "Failed to fetch orders",
      error: err.message
    });
  }
};
