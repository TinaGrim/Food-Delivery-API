// TODO: write the schema and model for Order (and the embedded OrderItem).
// See Part 2 (Data models) on the assignment page.

import mongoose from "mongoose";
const OrderItem = new mongoose.Schema({
  menuItem: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "MenuItem",
    required: true,
  },
  name: { type: String, required: true },
  price: { type: Number, min: 0.5, required: true },
  quantity: { type: Number, min: 1, required: true },
});
const Order = new mongoose.Schema(
  {
    _id: { type: mongoose.Schema.Types.ObjectId },
    customerName: { type: String, required: [true, "Name is required"] },
    customerPhone: { type: String, required: [true, "phone is required"] },
    restaurant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Restaurant",
      required: true,
    },
    driver: { type: mongoose.Schema.Types.ObjectId, ref: "Driver" },
    items: {
      type: [OrderItem],
      required: true,
      validate: {
        validator: (item) => Array.isArray(item) && item.length >= 1,
        message: "Order must have at least 1 item",
      },
    },
    total: { type: Number, required: true },
    status: {
      type: String,
      enum: ["pending", "preparing", "delivered", "cancelled"],
      default: "pending",
    },
  },
  { timestamps: true },
);
export default mongoose.model("Order", Order);
