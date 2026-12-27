// TODO: write the controller functions. See Part 8, endpoints 21-25.
import Driver from '../models/Driver.js';
import Order from '../models/Order.js';
import { httpError } from '../utils/httpError.js';
import { parsePagination, paginationMeta } from '../utils/pagination.js';
import { parseBoolean } from '../utils/query.js';

const VEHICLES = ['motorbike', 'tuktuk', 'car'];

export const getDrivers = async (req, res, next) => {
  try {
    const { page, limit } = parsePagination(req.query);
    const filter = {};

    if (req.query.vehicle !== undefined) {
      if (!VEHICLES.includes(req.query.vehicle)) throw httpError(400, 'Invalid vehicle');
      filter.vehicle = req.query.vehicle;
    }

    if (req.query.isAvailable !== undefined) {
      filter.isAvailable = parseBoolean(req.query.isAvailable, 'isAvailable');
    }

    const [data, total] = await Promise.all([
      Driver.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      Driver.countDocuments(filter),
    ]);

    res.json({ success: true, data, pagination: paginationMeta(page, limit, total) });
  } catch (err) {
    next(err);
  }
};

export const createDriver = async (req, res, next) => {
  try {
    const body = req.body || {};
    const driver = await Driver.create({
      name: body.name,
      phone: body.phone,
      vehicle: body.vehicle,
      isAvailable: body.isAvailable ?? true,
    });
    res.status(201).json({ success: true, data: driver });
  } catch (err) {
    next(err);
  }
};

export const updateDriver = async (req, res, next) => {
  try {
    const body = req.body || {};
    const driver = await Driver.findById(req.params.id);
    if (!driver) throw httpError(404, 'Driver not found');

    const wantsAvailable = body.isAvailable === true || body.isAvailable === 'true';
    if (wantsAvailable) {
      const activeOrder = await Order.exists({
        driver: driver._id,
        status: { $in: ['pending', 'preparing'] },
      });
      if (activeOrder) throw httpError(400, 'This driver still has an active order');
    }

    if (body.name !== undefined) driver.name = body.name;
    if (body.phone !== undefined) driver.phone = body.phone;
    if (body.vehicle !== undefined) driver.vehicle = body.vehicle;
    if (body.isAvailable !== undefined) driver.isAvailable = body.isAvailable;

    await driver.save();
    res.json({ success: true, data: driver });
  } catch (err) {
    next(err);
  }
};

export const deleteDriver = async (req, res, next) => {
  try {
    const driver = await Driver.findById(req.params.id);
    if (!driver) throw httpError(404, 'Driver not found');

    const activeOrder = await Order.exists({
      driver: driver._id,
      status: { $in: ['pending', 'preparing'] },
    });
    if (activeOrder) throw httpError(400, 'This driver still has an active order');

    await driver.deleteOne();
    res.json({ success: true, message: 'Driver deleted' });
  } catch (err) {
    next(err);
  }
};