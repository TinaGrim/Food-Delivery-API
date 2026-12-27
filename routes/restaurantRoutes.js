// TODO: create the router. See Part 4, endpoints 1-5.
import { Router } from "express";
import { getRestaurants } from "../controllers/restaurantController.js";

const router = Router()

router.get('/', getRestaurants)
export default router;