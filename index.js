import "./src/config/env.js";

import http from "http";
import application from "./src/config/expressConfig.js";
import { connectDb } from "./src/config/dbConfig.js";
import { initSocket } from "./src/config/socketConfig.js";

const start = async () => {
    await connectDb();

    const appServer = http.createServer(application);
    initSocket(appServer);

    const listenArgs = process.env.SERVER
        ? [process.env.PORT, process.env.SERVER]
        : [process.env.PORT];

    appServer.listen(...listenArgs, () => {
        console.log(`Server is running on port: ${process.env.PORT}`);
    });
};

start();
