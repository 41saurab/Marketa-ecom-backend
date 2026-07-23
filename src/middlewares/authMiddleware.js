import jwt from "jsonwebtoken";
import httpResponseCode from "../constants/httpResponseCode.js";
import httpResponseStatus from "../constants/httpResponseStatus.js";
import { ApiError } from "../utilities/ApiError.js";
import { authSvc } from "../modules/auth/authService.js";

const toSessionUser = (user) => ({
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    image: user.image,
    address: user.address,
    telephone: user.telephone,
    gender: user.gender,
});

export const checkLogin = async (req, res, next) => {
    try {
        let token = req.headers["authorization"] || null;
        if (!token) {
            throw new ApiError({ message: "Login first", httpCode: httpResponseCode.UNAUTHENTICATED, errorCode: httpResponseStatus.unauthenticated });
        }
        token = token.split(" ").pop();

        const data = jwt.verify(token, process.env.JWT_SECRET);
        const user = await authSvc.getUserByFilter({ _id: data.sub });

        req.loggedInUser = toSessionUser(user);
        next();
    } catch (exception) {
        if (exception instanceof jwt.TokenExpiredError) {
            next(new ApiError({ message: exception.message, httpCode: httpResponseCode.UNAUTHENTICATED, errorCode: httpResponseStatus.tokenExpired }));
        } else if (exception instanceof jwt.JsonWebTokenError) {
            next(new ApiError({ message: exception.message, httpCode: httpResponseCode.UNAUTHENTICATED, errorCode: httpResponseStatus.unauthenticated }));
        } else {
            next(exception);
        }
    }
};

export const refreshToken = async (req, res, next) => {
    try {
        const refreshTokenHeader = req.headers["refresh"] || null;
        if (!refreshTokenHeader) {
            // BUG FIX: the original called next(error) here without returning,
            // so execution continued into jwt.verify(null) below and could end
            // up calling next() a second time with a different error.
            throw new ApiError({ message: "Token not found", httpCode: httpResponseCode.UNAUTHENTICATED, errorCode: httpResponseStatus.unauthenticated });
        }

        const data = jwt.verify(refreshTokenHeader, process.env.JWT_SECRET);
        const user = await authSvc.getUserByFilter({ _id: data.sub });

        req.loggedInUser = toSessionUser(user);
        next();
    } catch (exception) {
        next(exception);
    }
};
