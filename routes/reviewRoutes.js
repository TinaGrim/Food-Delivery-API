// TODO: create the router. See Part 7, endpoints 16-20.
import { Router } from "express";
import { createReview, getReviewById, updateReview,deleteReview, getRestaurantReviews } from "../controllers/reviewController.js"; 

export const nestedReviewRouter = Router({ mergeParams: true });
nestedReviewRouter.get('/', getRestaurantReviews);
nestedReviewRouter.post('/', createReview);
const router = Router();
router.get('/:id', getReviewById)
router.patch('/:id', updateReview)
router.delete('/:id', deleteReview)


export default router;