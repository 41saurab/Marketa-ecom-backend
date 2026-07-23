import express from "express";
import { checkLogin } from "../../middlewares/authMiddleware.js";
import { bodyValidator } from "../../middlewares/requestValidatorMiddleware.js";
import { sendMessageDTO } from "./chatRequest.js";
import { chatCtrl } from "./chatController.js";

const chatRouter = express.Router();

chatRouter.post("/send", checkLogin, bodyValidator(sendMessageDTO), chatCtrl.sendMessage);
chatRouter.get("/with/:userId", checkLogin, chatCtrl.getConversation);

export default chatRouter;
