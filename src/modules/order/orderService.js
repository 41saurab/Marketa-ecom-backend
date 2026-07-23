import httpResponseCode from "../../constants/httpResponseCode.js";
import httpResponseStatus from "../../constants/httpResponseStatus.js";
import { ApiError } from "../../utilities/ApiError.js";
import { cartModel } from "./orderDetailModel.js";
import { orderModel } from "./orderModel.js";
import { transactionModel } from "./transactionModel.js";

const CART_POPULATE = [
    ["productId", ["_id", "title", "slug", "images", "price", "actualAmt", "discount"]],
    ["buyerId", ["_id", "name", "email", "phone", "role", "address"]],
    ["seller", ["_id", "name", "email", "phone", "role", "address"]],
];

const populateCart = (query) => CART_POPULATE.reduce((q, [path, select]) => q.populate(path, select), query);

class OrderService {
    findCartByFilter = async (filter) => {
        return await populateCart(cartModel.find(filter));
    };

    findSingleCartItemByFilter = async (filter) => {
        return await populateCart(cartModel.findOne(filter));
    };

    createCartItem = async (cartItem) => {
        const cart = new cartModel(cartItem);
        return await cart.save();
    };

    updateCartById = async (id, data) => {
        return await cartModel.findByIdAndUpdate(id, { $set: data }, { new: true });
    };

    removeCartByFilter = async (filter) => {
        const deleted = await cartModel.findOneAndDelete(filter);
        if (!deleted) {
            throw new ApiError({ message: "Cart item not found", httpCode: httpResponseCode.BAD_REQUEST, errorCode: httpResponseStatus.cart.notFound });
        }
        return deleted;
    };

    createOrder = async (orderData) => {
        const order = new orderModel(orderData);
        return await order.save();
    };

    getAllOrders = async (filter = {}) => {
        // BUG FIX: the original did `$match: { filter }`, which wraps the
        // filter object under a literal field named "filter" instead of using
        // it as match criteria - so this aggregation never actually filtered
        // by buyer for customers, it matched everything (or matched nothing
        // sensible) regardless of the filter passed in.
        return await orderModel.aggregate([
            { $match: filter },
            {
                $lookup: {
                    from: "carts",
                    localField: "_id",
                    foreignField: "orderId",
                    as: "detail",
                },
            },
            {
                $lookup: {
                    from: "users",
                    localField: "buyerId",
                    foreignField: "_id",
                    as: "buyer",
                },
            },
            { $unwind: { path: "$buyer", preserveNullAndEmptyArrays: true } },
        ]);
    };

    createTransactionSvc = async (orderId, transactionData) => {
        if (transactionData.paymentMethods === "cash" || transactionData.paymentMethods === "other") {
            transactionData.transactionCode = Date.now();
        }

        transactionData.orderId = orderId; // BUG FIX: original never set this, so transactions were never linked to their order
        transactionData.transactionDate = new Date();
        transactionData.status = "paid";

        const transaction = new transactionModel(transactionData);
        return await transaction.save();
    };
}

export const orderSvc = new OrderService();
