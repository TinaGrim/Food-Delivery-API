// TODO: write the schema and model for MenuItem.
// See Part 2 (Data models) on the assignment page.

import mongoose from "mongoose";
const MenuItem = new mongoose.Schema(
  {
    _id: { type: mongoose.Schema.Types.ObjectId },
    name: { type: String, required: [true, "Name is required"] },
    description: { type: String },
    price: {
      type: Number,
      min: 0.5,
      required: [true, "The price must be at least 0.5"],
    },
    restaurant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Restaurant",
      required: [true, "Restaurant is required"],
    },
    isAvailable: { type: Boolean, default: true },
  },
  { timestamps: true },
);
export default mongoose.model("MenuItem", MenuItem);
