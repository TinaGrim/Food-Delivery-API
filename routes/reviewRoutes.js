// TODO: create the router. See Part 7, endpoints 16-20.
import { Router } from "express";
import { getReviews } from "../controllers/reviewController.js"; 

const router = Router();
router.get('/', getReviews)

export default router;