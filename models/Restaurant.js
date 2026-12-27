// TODO: write the schema and model for Restaurant.
// See Part 2 (Data models) on the assignment page.

import mongoose from "mongoose";
const restaurant = new mongoose.Schema(
  {
    _id: { type: mongoose.Schema.Types.ObjectId },
    name: {
      type: String,
      trim: true,
      minlength: 2,
      required: [true, "Name is required"],
    },
    category: {
      type: String,
      enum: ["khmer", "chinese", "fast-food", "drink"],
      required: [true, "Category is required"],
    },
    address: { type: String, required: true },
    phone: { type: String },
    rating: 0,
    isOpen: { type: Boolean, default: true },
  },
  { timestamps: true },
);
export default mongoose.model("Restaurant", restaurant);
