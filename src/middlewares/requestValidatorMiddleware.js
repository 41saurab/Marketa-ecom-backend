import httpResponseCode from "../constants/httpResponseCode.js";
import httpResponseStatus from "../constants/httpResponseStatus.js";
import { ApiError } from "../utilities/ApiError.js";

export const bodyValidator = (schemaDTO) => {
    return async (req, res, next) => {
        try {
            req.body = await schemaDTO.validateAsync(req.body, { abortEarly: false });
            next();
        } catch (exception) {
            const detail = {};
            exception.details.forEach((error) => {
                detail[error.context.label] = error.message;
            });

            next(new ApiError({ message: "Validation failed", httpCode: httpResponseCode.BAD_REQUEST, errorCode: httpResponseStatus.validationFailed, detail }));
        }
    };
};
