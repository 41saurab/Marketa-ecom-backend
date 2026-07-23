import { chatModel } from "./chatModel.js";

class ChatService {
    sendMessage = async (data) => {
        const chat = new chatModel(data);
        return await chat.save();
    };

    getConversation = async (userA, userB) => {
        return await chatModel
            .find({
                $or: [
                    { sender: userA, receiver: userB },
                    { sender: userB, receiver: userA },
                ],
            })
            .sort({ createdAt: "asc" })
            .populate("sender", ["_id", "name", "image"])
            .populate("receiver", ["_id", "name", "image"]);
    };

    markAsRead = async (sender, receiver) => {
        return await chatModel.updateMany({ sender, receiver, isRead: false }, { $set: { isRead: true } });
    };
}

export const chatSvc = new ChatService();
