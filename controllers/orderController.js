// TODO: write the controller functions. See Part 6, endpoints 11-15.
import mongoose from 'mongoose';
import Order from '../models/Order.js';
import MenuItem from '../models/MenuItem.js';
import Restaurant from '../models/Restaurant.js';
import Driver from '../models/Driver.js';
import { httpError } from '../utils/httpError.js';
import { parsePagination, paginationMeta } from '../utils/pagination.js';

const STATUSES = ['pending', 'preparing', 'delivered', 'cancelled'];
const TRANSITIONS = {
  pending: ['preparing', 'cancelled'],
  preparing: ['delivered'],
  delivered: [],
  cancelled: [],
};

const populateOrder = (query) =>
  query.populate('restaurant', 'name phone').populate('driver', 'name phone');

export const createOrder = async (req, res, next) => {
  try {
    const body = req.body || {};
    const { customerName, customerPhone, restaurant: restaurantId, items } = body;

    if (!Array.isArray(items) || items.length === 0) {
      throw httpError(400, 'Order needs at least one item');
    }
    if (!restaurantId) throw httpError(400, 'Restaurant is required');

    const restaurant = await Restaurant.findById(restaurantId);
    if (!restaurant) throw httpError(404, 'Restaurant not found');
    if (!restaurant.isOpen) throw httpError(400, 'Restaurant is closed');

    const orderItems = [];
    let sum = 0;

    for (const item of items) {
      if (!item || !item.menuItem) throw httpError(400, 'Menu item is required');
      if (!Number.isInteger(item.quantity) || item.quantity < 1) {
        throw httpError(400, 'Quantity must be a whole number');
      }

      const menuItem = await MenuItem.findById(item.menuItem);
      if (!menuItem) throw httpError(404, 'Menu item not found');
      if (String(menuItem.restaurant) !== String(restaurant._id)) {
        throw httpError(400, `${menuItem.name} is from another restaurant`);
      }
      if (!menuItem.isAvailable) {
        throw httpError(400, `${menuItem.name} is not available`);
      }

      sum += menuItem.price * item.quantity;
      orderItems.push({
        menuItem: menuItem._id,
        name: menuItem.name,
        price: menuItem.price,
        quantity: item.quantity,
      });
    }

    const order = await Order.create({
      customerName,
      customerPhone,
      restaurant: restaurant._id,
      items: orderItems,
      total: Math.round(sum * 100) / 100,
      status: 'pending',
    });

    res.status(201).json({ success: true, data: order });
  } catch (err) {
    next(err);
  }
};

export const getOrders = async (req, res, next) => {
  try {
    const { page, limit } = parsePagination(req.query);
    const filter = {};

    if (req.query.status !== undefined) {
      if (!STATUSES.includes(req.query.status)) throw httpError(400, 'Invalid status');
      filter.status = req.query.status;
    }
    if (req.query.customerPhone !== undefined) {
      filter.customerPhone = req.query.customerPhone;
    }
    if (req.query.restaurant !== undefined) {
      if (!mongoose.isValidObjectId(req.query.restaurant)) {
        throw httpError(400, 'Invalid id');
      }
      filter.restaurant = req.query.restaurant;
    }

    const [data, total] = await Promise.all([
      populateOrder(
        Order.find(filter)
          .sort({ createdAt: -1 })
          .skip((page - 1) * limit)
          .limit(limit)
      ),
      Order.countDocuments(filter),
    ]);

    res.json({ success: true, data, pagination: paginationMeta(page, limit, total) });
  } catch (err) {
    next(err);
  }
};

export const getOrderById = async (req, res, next) => {
  try {
    const order = await populateOrder(Order.findById(req.params.id));
    if (!order) throw httpError(404, 'Order not found');
    res.json({ success: true, data: order });
  } catch (err) {
    next(err);
  }
};

export const updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body || {};
    if (!STATUSES.includes(status)) throw httpError(400, 'Invalid status');

    const order = await Order.findById(req.params.id);
    if (!order) throw httpError(404, 'Order not found');

    if (!TRANSITIONS[order.status].includes(status)) {
      throw httpError(400, `Cannot change status from ${order.status} to ${status}`);
    }

    order.status = status;
    await order.save();

    if (order.driver && ['delivered', 'cancelled'].includes(status)) {
      await Driver.findByIdAndUpdate(order.driver, { isAvailable: true });
    }

    res.json({ success: true, data: order });
  } catch (err) {
    next(err);
  }
};

export const assignDriver = async (req, res, next) => {
  try {
    const { driver: driverId } = req.body || {};
    if (!driverId) throw httpError(400, 'Driver is required');

    const order = await Order.findById(req.params.id);
    if (!order) throw httpError(404, 'Order not found');

    if (!['pending', 'preparing'].includes(order.status)) {
      throw httpError(400, 'The order must be pending or preparing');
    }
    if (order.driver) throw httpError(400, 'This order already has a driver');

    const driver = await Driver.findById(driverId);
    if (!driver) throw httpError(404, 'Driver not found');
    if (!driver.isAvailable) throw httpError(400, 'Driver is not available');

    order.driver = driver._id;
    await order.save();

    driver.isAvailable = false;
    await driver.save();

    await order.populate('driver', 'name phone');
    res.json({ success: true, data: order });
  } catch (err) {
    next(err);
  }
};

export const deleteOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) throw httpError(404, 'Order not found');

    if (!['pending', 'cancelled'].includes(order.status)) {
      throw httpError(400, 'Only pending or cancelled orders can be deleted');
    }

    if (order.status === 'pending' && order.driver) {
      await Driver.findByIdAndUpdate(order.driver, { isAvailable: true });
    }
    // cancelled order: do not change the driver

    await order.deleteOne();
    res.status(204).send();
  } catch (err) {
    next(err);
  }
};