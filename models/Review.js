// TODO: write the schema and model for Review.
// See Part 2 (Data models) on the assignment page.

import mongoose from "mongoose";
const review = new mongoose.Schema(
  {
    restaurant: { type: mongoose.Schema.Types.ObjectId,ref: 'Restaurant', required: [true,'restaurant is required'] },
    customerName: {type: String, required: [true, 'Customer name is required']},
    rating: {
      type: Number,
      min: 1,
      max: 5,
      required: [true, "Rating must be from 1 to 5"],
    },
    comment: { type: String, maxlength: 500 },
  },
  { timestamps: true },
);
export default mongoose.model("Review", review);
