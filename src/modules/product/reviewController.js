import httpResponseCode from "../../constants/httpResponseCode.js";
import httpResponseStatus from "../../constants/httpResponseStatus.js";
import { ApiResponse } from "../../utilities/ApiResponse.js";
import { asyncHandler } from "../../utilities/asyncHandler.js";
import { reviewSvc } from "./reviewService.js";

class ReviewController {
    createReview = asyncHandler(async (req, res) => {
        const data = await reviewSvc.transformReviewCreateData(req);
        const review = await reviewSvc.createReview(data);
        res.status(201).json(new ApiResponse(review, "Review created successfully", httpResponseStatus.review.createSuccess));
    });

    getReviewsByProductId = asyncHandler(async (req, res) => {
        const reviews = await reviewSvc.getReviewsByProductId(req.params.productId);

        if (!reviews) {
            return res.status(httpResponseCode.SUCCESS_OK).json(new ApiResponse([], "No reviews found for this product", httpResponseStatus.review.notFound));
        }

        res.json(new ApiResponse(reviews, "Reviews retrieved successfully", httpResponseStatus.review.listSuccess));
    });

    getReviewsByProductSlug = asyncHandler(async (req, res) => {
        const reviews = await reviewSvc.getReviewsByProductSlug(req.params.slug);

        if (!reviews) {
            return res.status(httpResponseCode.SUCCESS_OK).json(new ApiResponse([], "No reviews found for this product", httpResponseStatus.review.notFound));
        }

        res.json(new ApiResponse(reviews, "Reviews retrieved successfully", httpResponseStatus.review.listSuccess));
    });
}

export const reviewCtrl = new ReviewController();
