// TODO: write the controller functions. See Part 6, endpoints 11-15.
import Order from '../models/Order.js'

export const getOrders = async (req, res) => {
  try {

    const orders = await Order.find();
    // if (!orders) {
    //   return res.status(404).json({success: false, message: 'Order not found'})
    // }
    res.json({success: true, data: orders})
  } catch (err){
    
    next(err)
    // res.json({success: false, message: err.message})

  }


};
