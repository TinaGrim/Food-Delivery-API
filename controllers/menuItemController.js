// TODO: write the controller functions. See Part 5, endpoints 6-10.
import MenuItem from "../models/MenuItem.js";
export const getMenuItems = async (req, res) => {
  const menuItems = await MenuItem.find();
  res.json({ success: true, data: menuItems });
}; 