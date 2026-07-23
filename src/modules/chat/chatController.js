import httpResponseStatus from "../../constants/httpResponseStatus.js";
import { ApiResponse } from "../../utilities/ApiResponse.js";
import { asyncHandler } from "../../utilities/asyncHandler.js";
import { chatSvc } from "./chatService.js";

class ChatController {
    sendMessage = asyncHandler(async (req, res) => {
        const data = {
            sender: req.loggedInUser._id,
            receiver: req.body.receiver,
            message: req.body.message,
        };

        const chat = await chatSvc.sendMessage(data);
        res.status(201).json(new ApiResponse(chat, "Message sent", httpResponseStatus.chat.storeSuccess));
    });

    getConversation = asyncHandler(async (req, res) => {
        const { userId } = req.params;
        const conversation = await chatSvc.getConversation(req.loggedInUser._id, userId);
        await chatSvc.markAsRead(userId, req.loggedInUser._id);

        res.json(new ApiResponse(conversation, "Conversation retrieved", httpResponseStatus.chat.detailSuccess));
    });
}

export const chatCtrl = new ChatController();
