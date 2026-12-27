// TODO: create the router. See Part 4, endpoints 1-5.
import { Router } from "express";
import { getRestaurants, getRestaurantsById, createRestaurant, replaceRestaurant, deleteRestaurant } from "../controllers/restaurantController.js";
import {nestedReviewRouter} from './reviewRoutes.js'

const router = Router()

router.get('/', getRestaurants);
router.post('/', createRestaurant);
router.use('/:restaurantId/reviews', nestedReviewRouter);
router.get('/:id', getRestaurantsById)
router.put('/:id', replaceRestaurant)
router.delete('/:id', deleteRestaurant)

export default router;