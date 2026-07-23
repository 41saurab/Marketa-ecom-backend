import mongoose from "mongoose";
import { reviewModel } from "./reviewModel.js";

class ReviewService {
    transformReviewCreateData = async (req) => {
        // BUG FIX: `reviewBy` is required on the model but the original never
        // populated it here, relying on the client to send it manually in the
        // body. Every other module in this project sets the "who did this"
        // field from req.loggedInUser, so this brings review creation in line
        // with that convention.
        return {
            ...req.body,
            reviewBy: req.loggedInUser._id,
        };
    };

    createReview = async (data) => {
        const review = new reviewModel(data);
        return await review.save();
    };

    #aggregateReviews = async (pipeline) => {
        const reviews = await reviewModel.aggregate(pipeline);
        if (reviews.length === 0) {
            return null;
        }

        const [result] = reviews;
        return {
            productId: result._id,
            averageRating: result.averageRating,
            totalReviews: result.totalReviews,
            reviews: result.reviews,
        };
    };

    getReviewsByProductId = async (productId) => {
        return await this.#aggregateReviews([
            { $match: { productId: new mongoose.Types.ObjectId(productId) } },
            {
                $group: {
                    _id: "$productId",
                    averageRating: { $avg: "$rate" },
                    totalReviews: { $sum: 1 },
                    reviews: { $push: "$$ROOT" },
                },
            },
        ]);
    };

    getReviewsByProductSlug = async (slug) => {
        return await this.#aggregateReviews([
            {
                $lookup: {
                    from: "products",
                    localField: "productId",
                    foreignField: "_id",
                    as: "productDetails",
                },
            },
            { $unwind: "$productDetails" },
            { $match: { "productDetails.slug": slug } },
            {
                $project: {
                    _id: 1,
                    productId: 1,
                    rate: 1,
                    review: 1,
                    reviewBy: 1,
                },
            },
            {
                $group: {
                    _id: "$productId",
                    averageRating: { $avg: "$rate" },
                    totalReviews: { $sum: 1 },
                    reviews: { $push: "$$ROOT" },
                },
            },
        ]);
    };
}

export const reviewSvc = new ReviewService();
