// TODO: write the controller functions. See Part 4, endpoints 1-5.

import Restaurant from "../models/Restaurant.js";
import mongoose from "mongoose";
import MenuItem from "../models/MenuItem.js";
import Order from "../models/Order.js";
import Review from "../models/Review.js";
import { httpError } from "../utils/httpError.js";
import { parsePagination } from "../utils/pagination.js";
import { parseSort } from "../utils/query.js";
import { paginationMeta } from "../utils/pagination.js";

const CATEORIES = ["khmer", "chinese", "fast-food", "drinks", "other"];

export const getRestaurants = async (req, res, next) => {
  try {
    const { page, limit } = parsePagination(req.query);
    const filter = {};
    if (req.query.category !== undefined) {
      if (!CATEORIES.includes(req.query.category)) {
        throw httpError(400, "Invalid category");
      }
      filter.category = req.query.category;
    }
    if (req.query.search !== undefined && req.query.search !== "") {
      const escaped = String(req.query.search).replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&",
      );
      filter.name = { $regex: escaped, $options: "i" };
    }
    const sort = parseSort(req.query.sort, ["rating", "-rating", "name"], {
      createdAt: -1,
    });
    const [data, total] = await Promise.all([
      Restaurant.find(filter)
        .sort(sort)
        .skip((page - 1) * limit)
        .limit(limit),
      Restaurant.countDocuments(filter),
    ]);
    res.json({
      success: true,
      data,
      pagination: paginationMeta(page, limit, total),
    });

    // const restaurants = await Restaurant.find()
    //
    // if (!restaurants) {
    //   return res.status(404).json({success: false, message: 'Restaurant not found'})
    // }
    // res.json({success: true, data: restaurants})
  } catch (err) {
    next(err);
    // res.json({success: false, message: err.message})
  }
};

export const getRestaurantsById = async (req, res, next) => {
  try {
    const restaurant = await Restaurant.findById(req.params.id);
    if (!restaurant) throw httpError(404, "Restaurant not found");
    res.json({ success: true, data: restaurant });
  } catch (err) {
    next(err);
  }
};
export const createRestaurant = async (req, res, next) => {
  try {
    const body = req.body || {};
    const restaurant = await Restaurant.create({
      name: body.name,
      category: body.category,
      address: body.address,
      phone: body.phone,
      isOpen: body.isOpen,
      rating: 0,
    });
    res.status(201).json({ success: true, data: restaurant });
  } catch (err) {
    next(err);
  }
};
export const replaceRestaurant = async (req, res, next) => {
  try {
    const body = req.body || {};
    if (!body.name || !body.category || !body.address) {
      throw httpError(400, "name, category and address are required");
    }
    const restaurant = await Restaurant.findById(req.params.id);
    if (!restaurant) throw httpError(404, "Restaurant not found");
    restaurant.name = body.name;
    restaurant.category = body.category;
    restaurant.address = body.address;
    restaurant.phone = body.phone;
    restaurant.isOpen = body.isOpen ?? true;
    await restaurant.save();
    res.json({ success: true, data: restaurant });
  } catch (err) {
    next(err);
  }
};
export const deleteRestaurant = async (req, res, next) => {
  try {
    const restaurant = await Restaurant.findById(req.params.id);
    if (!restaurant) throw httpError(404, 'Restaurant not found');

    const hasActiveOrder = await Order.exists({
      restaurant: restaurant._id,
      status: { $in: ['pending', 'preparing'] },
    });
    if (hasActiveOrder) {
      throw httpError(400, 'This restaurant still has an active order');
    }

    await Review.deleteMany({ restaurant: restaurant._id });
    await restaurant.deleteOne();

    res.json({ success: true, message: 'Restaurant deleted' });
  } catch (err) {
    next(err);
  }
};