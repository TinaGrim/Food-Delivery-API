// TODO: create the router. See Part 6, endpoints 11-15.
import { Router } from "express";
import { getOrders } from "../controllers/orderController.js";

const router = Router();

router.get('/', getOrders)
export default router;