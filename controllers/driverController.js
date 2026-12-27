// TODO: write the controller functions. See Part 8, endpoints 21-25.
import Driver from '../models/Driver.js'

export const getDrivers = async (req, res, next) => {
  try {
    const drivers = await Driver.find() 
    if (!drivers) {
      return res.status(404).json({success: false, message: 'Driver not found'})
    }
    res.json({ success: true, data: drivers })
  } catch (err) {
    next(err)
    // res.json({success: false, message: err.message})
  }
}