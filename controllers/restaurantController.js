// TODO: write the controller functions. See Part 4, endpoints 1-5.

import Restaurant from '../models/Restaurant.js'
export const getRestaurants = async (req, res) => {
  try {
    
    const restaurants = await Restaurant.find()
    
    if (!restaurants) {
      return res.status(404).json({success: false, message: 'Restaurant not found'})
    }
    res.json({success: true, data: restaurants})
  } catch {
    next(err)
    // res.json({success: false, message: err.message})
  }
  
}