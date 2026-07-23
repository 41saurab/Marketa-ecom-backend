import jwt from "jsonwebtoken";

/**
 * Generates a random alphanumeric string, used for OTP-style activation tokens.
 * @param {number} len
 */
export const generateRandomString = (len = 100) => {
    const chars = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
    let random = "";
    for (let i = 0; i < len; i++) {
        const randomPosition = Math.floor(Math.random() * chars.length);
        random += chars[randomPosition];
    }
    return random;
};

/**
 * Returns a Date `min` minutes in the future. Used for OTP expiry timestamps.
 * @param {number} min
 */
export const generateDateTime = (min) => {
    const today = new Date();
    today.setMinutes(today.getMinutes() + Number(min));
    return today;
};

/**
 * Issues an access token + refresh token pair for a user id.
 * Factored out because the original duplicated this exact jwt.sign() pair
 * in both authController.login and authController.refreshToken.
 * @param {string|import("mongoose").Types.ObjectId} userId
 */
export const issueAuthTokens = (userId) => {
    const payload = { sub: userId };
    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "10h" });
    const refreshToken = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "15d" });
    return { token, refreshToken };
};
