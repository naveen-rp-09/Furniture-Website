import Newsletter from "../models/newsletterModel.js";

export const subscribe = async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ message: "Email required" });
  try {
    const n = await Newsletter.create({ email });
    res.status(201).json({ message: "Subscribed", newsletter: n });
  } catch (err) {
    res.status(400).json({ message: "Already subscribed or invalid", error: err.message });
  }
};
