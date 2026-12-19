// TODO: write the controller functions. See Part 4, endpoints 1-5.

import Restaurant from '../models/Restaurant.js'
export const getRestaurants = async (req, res) => {
  const restaurants = Restaurant.find()
  res.json({success: true, data: restaurants})
}