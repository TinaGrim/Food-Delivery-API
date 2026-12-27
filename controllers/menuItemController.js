// TODO: write the controller functions. See Part 5, endpoints 6-10.
import MenuItem from "../models/MenuItem.js";
export const getMenuItems = async (req, res, next) => {
  try {
    
    const menuItems = await MenuItem.find();
    if (!menuItems) {
      return res.status(404).json({success: false, message: 'Menu not found'})
    }
    res.json({ success: true, data: menuItems });
  } catch {
    next(err)
    // res.json({success: false, message: err.message})
  }
}; 