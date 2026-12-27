// TODO: write the schema and model for Restaurant.
// See Part 2 (Data models) on the assignment page.

import mongoose from "mongoose";
const restaurant = new mongoose.Schema(
  {
    name: {
      type: String,
      trim: true,
      minlength: 2,
      required: [true, "Name is required"],
    },
    category: {
      type: String,
      enum: ["khmer", "chinese", "fast-food", "drinks", "other"],
      required: [true, "Category is required"],
    },
    address: { type: String, required: true },
    phone: { type: String },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    isOpen: { type: Boolean, default: true },
  },
  { timestamps: true },
);
export default mongoose.model("Restaurant", restaurant);
