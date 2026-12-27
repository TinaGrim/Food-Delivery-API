// TODO: write the controller functions. See Part 7, endpoints 16-20.

import mongoose from 'mongoose';
import Review from '../models/Review.js';
import Restaurant from '../models/Restaurant.js';
import { httpError } from '../utils/httpError.js';
import { parsePagination, paginationMeta } from '../utils/pagination.js';
import { parseSort } from '../utils/query.js';

const recalculateRestaurantRating = async (restaurantId) => {
  const result = await Review.aggregate([
    { $match: { restaurant: new mongoose.Types.ObjectId(restaurantId) } },
    { $group: { _id: null, average: { $avg: '$rating' } } },
  ]);

  const rating = result.length ? Math.round(result[0].average * 10) / 10 : 0;
  await Restaurant.findByIdAndUpdate(restaurantId, { rating });
};

export const getRestaurantReviews = async (req, res, next) => {
  try {
    const { restaurantId } = req.params;
    if (!mongoose.isValidObjectId(restaurantId)) throw httpError(400, 'Invalid id');

    const restaurant = await Restaurant.findById(restaurantId);
    if (!restaurant) throw httpError(404, 'Restaurant not found');

    const { page, limit } = parsePagination(req.query);
    const filter = { restaurant: restaurant._id };

    if (req.query.rating !== undefined) {
      const rating = Number(req.query.rating);
      if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
        throw httpError(400, 'Rating must be from 1 to 5');
      }
      filter.rating = rating;
    }

    const sort = parseSort(req.query.sort, ['rating', '-rating'], { createdAt: -1 });

    const [data, total] = await Promise.all([
      Review.find(filter)
        .sort(sort)
        .skip((page - 1) * limit)
        .limit(limit),
      Review.countDocuments(filter),
    ]);

    res.json({ success: true, data, pagination: paginationMeta(page, limit, total) });
  } catch (err) {
    next(err);
  }
};

export const createReview = async (req, res, next) => {
  try {
    const { restaurantId } = req.params;
    if (!mongoose.isValidObjectId(restaurantId)) throw httpError(400, 'Invalid id cannot create review');

    const restaurant = await Restaurant.findById(restaurantId);
    if (!restaurant) throw httpError(404, 'Restaurant not found');

    const body = req.body || {};
    const review = await Review.create({
      restaurant: restaurant._id,
      customerName: body.customerName,
      rating: body.rating,
      comment: body.comment,
    });

    await recalculateRestaurantRating(restaurant._id);
    res.status(201).json({ success: true, data: review });
  } catch (err) {
    next(err);
  }
};

export const getReviewById = async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.id).populate('restaurant', 'name');
    if (!review) throw httpError(404, 'Review not found');
    res.json({ success: true, data: review });
  } catch (err) {
    next(err);
  }
};

export const updateReview = async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) throw httpError(404, 'Review not found');

    const body = req.body || {};
    if (body.rating !== undefined) review.rating = body.rating;
    if (body.comment !== undefined) review.comment = body.comment;
    // only rating and comment can change

    await review.save();
    await recalculateRestaurantRating(review.restaurant);

    res.json({ success: true, data: review });
  } catch (err) {
    next(err);
  }
};

export const deleteReview = async (req, res, next) => {
  try {
    const review = await Review.findByIdAndDelete(req.params.id);
    if (!review) throw httpError(404, 'Review not found');

    await recalculateRestaurantRating(review.restaurant);
    res.json({ success: true, message: 'Review deleted' });
  } catch (err) {
    next(err);
  }
};