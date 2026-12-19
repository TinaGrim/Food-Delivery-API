// TODO: write the controller functions. See Part 6, endpoints 11-15.
import Order from '../models/Order.js'

export const getOrders = async (req, res) => {
  const orders = await Order.find();
  res.json({success: true, data: orders})
};