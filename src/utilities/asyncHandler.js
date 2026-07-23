/**
 * Wraps an async Express handler so rejected promises are forwarded to next(),
 * instead of every controller method needing its own try { ... } catch (exception) { next(exception) }.
 *
 * Usage:
 *   store = asyncHandler(async (req, res) => { ... });
 */
export const asyncHandler = (fn) => (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
};
