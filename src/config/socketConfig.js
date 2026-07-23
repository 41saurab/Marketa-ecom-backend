import { Server } from "socket.io";

/**
 * Attaches Socket.IO to the given HTTP server. Extracted out of index.js
 * (which previously mixed HTTP server bootstrap, socket wiring, and env
 * loading all in one file) so index.js only has to describe "how the app
 * starts up".
 */
export const initSocket = (httpServer) => {
    const io = new Server(httpServer, {
        cors: {
            origin: "*",
        },
    });

    io.on("connection", (socket) => {
        socket.on("newMessage", (data) => {
            socket.broadcast.emit("newMessageReceived", data);
        });
    });

    return io;
};
