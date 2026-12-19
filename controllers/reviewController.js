// TODO: write the controller functions. See Part 7, endpoints 16-20.

import Review from '../models/Review.js'
export const getReview = async (req, res) => {
  const reviews = Review.find()
  res.json({success: true, data: reviews})
}