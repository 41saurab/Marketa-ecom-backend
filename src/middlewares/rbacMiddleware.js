import httpResponseCode from "../constants/httpResponseCode.js";
import httpResponseStatus from "../constants/httpResponseStatus.js";
import { ApiError } from "../utilities/ApiError.js";

export const checkPermission = (allowedBy) => {
    return (req, res, next) => {
        if (!allowedBy || allowedBy.length === 0) {
            return next(new ApiError({ message: "User role required", httpCode: httpResponseCode.ACCESS_DENIED, errorCode: httpResponseStatus.emptyRole }));
        }

        if (!Array.isArray(allowedBy)) {
            return next(new ApiError({ message: "Role should be array", httpCode: httpResponseCode.ACCESS_DENIED, errorCode: httpResponseStatus.roleShouldBeArray }));
        }

        if (allowedBy.includes(req.loggedInUser.role)) {
            return next();
        }

        next(new ApiError({ message: "You do not have permission to access this endpoint", httpCode: httpResponseCode.ACCESS_DENIED, errorCode: httpResponseStatus.accessDenied }));
    };
};
