import httpResponseCode from "../constants/httpResponseCode.js";
import httpResponseStatus from "../constants/httpResponseStatus.js";
import { ApiError } from "../utilities/ApiError.js";
import { ApiResponse } from "../utilities/ApiResponse.js";

export const notFoundHandler = (req, res, next) => {
    next(new ApiError({ message: "Page not found", httpCode: httpResponseCode.NOT_FOUND, errorCode: httpResponseStatus.notFound }));
};

/**
 * Single place that turns any thrown error into the standard response envelope.
 *
 * The original read `error.status` as the HTTP code and `error.statusCode` as
 * the string label - both plain object properties with the opposite of the
 * obvious meaning, since every throw site had to know that convention. This
 * version reads httpCode/errorCode off an ApiError, and still degrades
 * gracefully for anything else (raw Error, Mongo duplicate-key error, etc.)
 * so nothing that used to reach the handler starts crashing.
 */
export const errorHandler = (error, req, res, next) => {
    console.error("Unhandled error:", error);

    let httpCode = error.httpCode || httpResponseCode.INTERNAL_SERVER_ERROR;
    let errorCode = error.errorCode || httpResponseStatus.internalServerError;
    let message = error.message || "Internal Server Error";
    const detail = error.detail || null;

    // Mongoose duplicate-key error
    if (+error.code === 11000) {
        httpCode = httpResponseCode.BAD_REQUEST;
        errorCode = httpResponseStatus.validationFailed;
        message = Object.keys(error.keyPattern || {}).reduce((acc, field) => {
            acc[field] = `${field} should be unique`;
            return acc;
        }, {});
    }

    res.status(httpCode).json(new ApiResponse(detail, message, errorCode, null));
};
