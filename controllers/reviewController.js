// TODO: write the controller functions. See Part 7, endpoints 16-20.

import Review from '../models/Review.js'
export const getReviews = async (req, res) => {
  try {
    
    const reviews = await Review.find();
    if (!reviews) {
      return res.status(404).json({success: false, message: 'Review not found'})
    }
    res.json({success: true, data: reviews})
  } catch {
    next(err)
    // res.json({success: false, message: err.message})
  }
  
}