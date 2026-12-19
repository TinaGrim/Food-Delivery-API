// TODO: write the controller functions. See Part 8, endpoints 21-25.
import Driver from '../models/Driver.js'

export const getDrivers = async (req, res) => {
  const drivers = await Driver.find() 
  res.json({ success: true, data: drivers })
}