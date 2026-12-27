// TODO: create the router. See Part 6, endpoints 11-15.
import { Router } from "express";
import { getOrders, createOrder, getOrderById, updateOrderStatus, assignDriver, deleteOrder } from "../controllers/orderController.js";

const router = Router();

router.get('/', getOrders)
router.post('/', createOrder)
router.get('/:id', getOrderById)
router.patch('/:id/status', updateOrderStatus)
router.patch('/:id/driver', assignDriver)
router.delete('/:id', deleteOrder)
export default router;