import dotenv from "dotenv";

dotenv.config();

const REQUIRED_ENV_VARS = ["PORT", "MONGODB_URL", "MONGODB_NAME", "JWT_SECRET", "CLOUDINARY_CLIENT_NAME", "CLOUDINARY_API_KEY", "CLOUDINARY_API_SECRET"];

const missing = REQUIRED_ENV_VARS.filter((key) => !process.env[key]);

if (missing.length > 0) {
    console.error(`Missing required environment variable(s): ${missing.join(", ")}. Check your .env against .env.sample.`);
    process.exit(1);
}
