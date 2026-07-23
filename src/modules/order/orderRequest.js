import Joi from "joi";

export const addToCartDTO = Joi.object({
    productId: Joi.string().required(),
    quantity: Joi.number().min(1).required(),
});

export const removeFromCartDTO = Joi.object({
    cartId: Joi.string().required(),
    quantity: Joi.number().min(0).required(),
});

export const checkoutDTO = Joi.object({
    cartId: Joi.array().items(Joi.string().required()).required(),
    discount: Joi.number().min(0).allow(null, "", 0).default(0),
});

export const transactionDTO = Joi.object({
    amount: Joi.number().min(1).required(),
    transactionCode: Joi.string().allow(null, "").default(null),
    paymentMethods: Joi.string()
        .regex(/^(cash|esewa|khalti|bank|connectips|other)$/)
        .default("cash"),
    response: Joi.any(),
}).unknown();
