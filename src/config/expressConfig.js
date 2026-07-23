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

application.use(cors());
application.use(express.json());
application.use(express.urlencoded({ extended: true }));

application.use("/api/v1", router);

application.use(notFoundHandler);
application.use(errorHandler);

export default application;
