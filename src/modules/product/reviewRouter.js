import express from "express";
import { checkLogin } from "../../middlewares/authMiddleware.js";
import { reviewCtrl } from "./reviewController.js";
import { bodyValidator } from "../../middlewares/requestValidatorMiddleware.js";
import { reviewCreateDTO } from "./reviewRequest.js";

const reviewRouter = express.Router();

reviewRouter.post("/create", checkLogin, bodyValidator(reviewCreateDTO), reviewCtrl.createReview);
reviewRouter.get("/all-reviews/:productId", checkLogin, reviewCtrl.getReviewsByProductId);

// BUG FIX: originally "/:slug/:bg-slug" - two path params where the controller
// only ever read `req.params.slug`, making the route unreachable as intended.
reviewRouter.get("/by-slug/:slug", checkLogin, reviewCtrl.getReviewsByProductSlug);

export default reviewRouter;
