const mongoose = require("mongoose");

const PaymentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    phone: String,
    email: String,
    totalAmount: { type: Number, required: true },
    advancedPaid: { type: Number, default: 0 },
    paymentMode: { type: String, default: "Cash" },
    note: String,
    date: { type: Date, default: Date.now },
  },
  { timestamps: true }   // 👈 important
);

module.exports = mongoose.model("Payment", PaymentSchema);
