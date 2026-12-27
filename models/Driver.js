// TODO: write the schema and model for Driver.
// See Part 2 (Data models) on the assignment page.

import mongoose, { mongo } from "mongoose";

const Driver = new mongoose.Schema(
  {
    _id: { type: mongoose.Schema.Types.ObjectId },
    name: { type: String, required: [true, "Name is required"], trim: true },
    phone: {
      type: String,
      required: [true, "Phone number is required"],
      unique: true,
    },
    vechicle: {
      type: String,
      enum: ["motorbike", "tuktuk", "car"],
      required: [true, "vehicle is required"],
    },
    isAvailable: { type: Boolean, default: true },
  },
  { timestamps: true },
);
export default mongoose.model("Driver", Driver);
