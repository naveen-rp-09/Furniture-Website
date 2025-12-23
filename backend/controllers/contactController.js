import Contact from "../models/contactModel.js";
import nodemailer from "nodemailer";

export const submitContact = async (req, res) => {
  const { name, email, subject, message } = req.body;
  const c = await Contact.create({ name, email, subject, message });

  // Try sending an email notification (optional)
  try {
    if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
      const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS }
      });
      await transporter.sendMail({
        from: process.env.EMAIL_USER,
        to: process.env.EMAIL_USER,
        subject: `Contact form: ${subject}`,
        text: `${name} <${email}> says:\n\n${message}`
      });
    }
  } catch (err) {
    console.warn("Email send failed:", err.message);
  }

  res.status(201).json({ message: "Message received", contact: c });
};
