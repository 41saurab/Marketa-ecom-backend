import express from "express";
import cors from "cors";
import fs from "fs";
import router from "./routerConfig.js";
import {
    notFoundHandler,
    errorHandler,
} from "../middlewares/errorHandlerMiddleware.js";

if (!fs.existsSync("./public")) {
    fs.mkdirSync("./public", { recursive: true });
}

const application = express();

application.use(
    cors({
        origin: process.env.FRONTEND_URL,
        methods: ["GET", "POST", "DELETE", "PUT", "PATCH"],
        allowedHeaders: ["Content-Type", "Authorization"],
        credentials: true,
    })
);
application.use(express.json());
application.use(express.urlencoded({ extended: true }));

application.use("/api/v1", router);

application.use(notFoundHandler);
application.use(errorHandler);

export default application;
