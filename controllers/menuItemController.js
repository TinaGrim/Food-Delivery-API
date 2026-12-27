// TODO: write the controller functions. See Part 5, endpoints 6-10.
import mongoose from 'mongoose';
import MenuItem from '../models/MenuItem.js';
import Restaurant from '../models/Restaurant.js';
import { httpError } from '../utils/httpError.js';
import { parsePagination, paginationMeta } from '../utils/pagination.js';
import { parseBoolean, parseSort } from '../utils/query.js';

export const getMenuItems = async (req, res, next) => {
  try {
    const { page, limit } = parsePagination(req.query);
    const filter = {};

    if (req.query.restaurant !== undefined) {
      if (!mongoose.isValidObjectId(req.query.restaurant)) {
        throw httpError(400, 'Invalid id');
      }
      filter.restaurant = req.query.restaurant;
    }

    const priceFilter = {};

    if (req.query.minPrice !== undefined) {
      const minPrice = Number(req.query.minPrice);
      if (req.query.minPrice === '' || Number.isNaN(minPrice)) {
        throw httpError(400, 'minPrice must be a number');
      }
      priceFilter.$gte = minPrice;
    }

    if (req.query.maxPrice !== undefined) {
      const maxPrice = Number(req.query.maxPrice);
      if (req.query.maxPrice === '' || Number.isNaN(maxPrice)) {
        throw httpError(400, 'maxPrice must be a number');
      }
      priceFilter.$lte = maxPrice;
    }

    if (priceFilter.$gte !== undefined && priceFilter.$lte !== undefined && priceFilter.$gte > priceFilter.$lte) {
      throw httpError(400, 'minPrice cannot be greater than maxPrice');
    }

    if (Object.keys(priceFilter).length > 0) {
      filter.price = priceFilter;
    }

    if (req.query.isAvailable !== undefined) {
      filter.isAvailable = parseBoolean(req.query.isAvailable, 'isAvailable');
    }

    const sort = parseSort(req.query.sort, ['price', '-price'], { createdAt: -1 });

    const [data, total] = await Promise.all([
      MenuItem.find(filter)
        .sort(sort)
        .skip((page - 1) * limit)
        .limit(limit),
      MenuItem.countDocuments(filter),
    ]);

    res.json({ success: true, data, pagination: paginationMeta(page, limit, total) });
  } catch (err) {
    next(err);
  }
};

export const getMenuItemById = async (req, res, next) => {
  try {
    const menuItem = await MenuItem.findById(req.params.id).populate('restaurant', 'name address');
    if (!menuItem) throw httpError(404, 'Menu item not found');
    res.json({ success: true, data: menuItem });
  } catch (err) {
    next(err);
  }
};

export const createMenuItem = async (req, res, next) => {
  try {
    const body = req.body || {};
    if (!body.restaurant) throw httpError(400, 'Restaurant is required');

    const restaurant = await Restaurant.findById(body.restaurant);
    if (!restaurant) throw httpError(404, 'Restaurant not found');

    const menuItem = await MenuItem.create({
      name: body.name,
      description: body.description,
      price: body.price,
      restaurant: body.restaurant,
      isAvailable: body.isAvailable ?? true,
    });

    res.status(201).json({ success: true, data: menuItem });
  } catch (err) {
    next(err);
  }
};

export const updateMenuItem = async (req, res, next) => {
  try {
    const body = req.body || {};
    const updates = {};
    if (body.name !== undefined) updates.name = body.name;
    if (body.description !== undefined) updates.description = body.description;
    if (body.price !== undefined) updates.price = body.price;
    if (body.isAvailable !== undefined) updates.isAvailable = body.isAvailable;
    // restaurant is intentionally ignored: cannot move item to another restaurant

    const menuItem = await MenuItem.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });
    if (!menuItem) throw httpError(404, 'Menu item not found');
    res.json({ success: true, data: menuItem });
  } catch (err) {
    next(err);
  }
};

export const deleteMenuItem = async (req, res, next) => {
  try {
    const menuItem = await MenuItem.findByIdAndDelete(req.params.id);
    if (!menuItem) throw httpError(404, 'Menu item not found');
    res.json({ success: true, message: 'Menu item deleted' });
  } catch (err) {
    next(err);
  }
}; 