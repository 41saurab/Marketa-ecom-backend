import Joi from "joi";

export const sendMessageDTO = Joi.object({
    receiver: Joi.string().required(),
    message: Joi.string().min(1).required(),
});
