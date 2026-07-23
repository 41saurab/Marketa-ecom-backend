/**
 * Standard application error.
 *
 * The original codebase threw plain objects like:
 *   throw { status: httpResponseCode.BAD_REQUEST, message: "...", statusCode: httpResponseStatus.notFound }
 *
 * which was confusing because `status` held the numeric HTTP code and `statusCode`
 * held the string error label (inverted from what the names suggest). ApiError
 * replaces that pattern with clearly named fields and is a real Error subclass,
 * so it carries a stack trace and works with `instanceof` checks.
 */
export class ApiError extends Error {
    /**
     * @param {Object} params
     * @param {string} params.message - Human readable message.
     * @param {number} [params.httpCode] - HTTP status code to send (e.g. 404).
     * @param {string} [params.errorCode] - Machine readable status label (e.g. "NOT_FOUND").
     * @param {Object|null} [params.detail] - Optional extra detail (e.g. field-level validation errors).
     */
    constructor({ message = "Something went wrong", httpCode = 500, errorCode = "INTERNAL_SERVER_ERROR", detail = null }) {
        super(message);
        this.name = "ApiError";
        this.httpCode = httpCode;
        this.errorCode = errorCode;
        this.detail = detail;
        Error.captureStackTrace?.(this, this.constructor);
    }
}
