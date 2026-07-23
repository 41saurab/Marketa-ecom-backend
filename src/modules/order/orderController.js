import httpResponseCode from "../../constants/httpResponseCode.js";
import httpResponseStatus from "../../constants/httpResponseStatus.js";
import { productSvc } from "../product/productService.js";
import { ApiError } from "../../utilities/ApiError.js";
import { ApiResponse } from "../../utilities/ApiResponse.js";
import { asyncHandler } from "../../utilities/asyncHandler.js";
import { orderSvc } from "./orderService.js";

const VAT_RATE = 0.13; // 13% VAT
const SERVICE_CHARGE = 100;

class OrderController {
    addToCart = asyncHandler(async (req, res) => {
        const { productId, quantity } = req.body;
        const buyer = req.loggedInUser;

        const productDetail = await productSvc.getSingleDataByFilter({ _id: productId, status: "active" }, "Product does not exist");

        const existingCart = await orderSvc.findSingleCartItemByFilter({
            buyerId: buyer._id,
            productId,
            orderId: null,
        });

        if (existingCart) {
            const qty = quantity + existingCart.quantity;
            const cart = await orderSvc.updateCartById(existingCart._id, {
                amount: productDetail.actualAmt * qty,
                quantity: qty,
            });
            return res.json(new ApiResponse(cart, "Product quantity updated in cart successfully", httpResponseStatus.cart.updateSuccess));
        }

        const cart = await orderSvc.createCartItem({
            orderId: null,
            productId,
            buyerId: buyer._id,
            quantity,
            price: productDetail.actualAmt,
            amount: productDetail.actualAmt * quantity,
            status: "new",
            seller: productDetail?.seller?._id,
        });

        res.status(201).json(new ApiResponse(cart, "Product added to cart successfully", httpResponseStatus.cart.addSuccess));
    });

    viewAllCartItems = asyncHandler(async (req, res) => {
        const loggedInUser = req.loggedInUser;

        // BUG FIX: original compared the whole user object to the string
        // "customer" (`loggedInUser === "customer"`), which is always false,
        // so every role - including plain customers - saw every buyer's cart.
        let filter = { orderId: null };
        if (loggedInUser.role === "customer") {
            filter = { ...filter, buyerId: loggedInUser._id };
        }

        const allCartItems = await orderSvc.findCartByFilter(filter);
        res.json(new ApiResponse(allCartItems, "All cart items", httpResponseStatus.cart.listSuccess));
    });

    removeFromCart = asyncHandler(async (req, res) => {
        const { cartId, quantity } = req.body;

        const cartItem = await orderSvc.findSingleCartItemByFilter({ _id: cartId });
        if (!cartItem) {
            throw new ApiError({ message: "Cart item not found", httpCode: httpResponseCode.NOT_FOUND, errorCode: httpResponseStatus.cart.notFound });
        }

        if (quantity <= 0 || cartItem.quantity === quantity) {
            const removed = await orderSvc.removeCartByFilter({ _id: cartId });
            return res.json(new ApiResponse(removed, "Cart item removed successfully", httpResponseStatus.cart.removeSuccess));
        }

        if (cartItem.quantity < quantity) {
            throw new ApiError({ message: "Cannot remove more than the quantity currently in cart.", httpCode: httpResponseCode.BAD_REQUEST, errorCode: httpResponseStatus.cart.invalidQuantity });
        }

        const remainingQty = cartItem.quantity - quantity;
        const updated = await orderSvc.updateCartById(cartItem._id, {
            quantity: remainingQty,
            amount: cartItem.productId.actualAmt * remainingQty,
        });

        res.json(new ApiResponse(updated, "Cart item quantity reduced successfully", httpResponseStatus.cart.removeSuccess));
    });

    checkout = asyncHandler(async (req, res) => {
        const { cartId, discount } = req.body;
        const loggedInUser = req.loggedInUser;

        const cartDetails = await orderSvc.findCartByFilter({ _id: { $in: cartId }, orderId: null });

        if (!cartDetails || cartId.length !== cartDetails.length) {
            throw new ApiError({ message: "Order already placed", httpCode: httpResponseCode.BAD_REQUEST, errorCode: httpResponseStatus.cart.notFound });
        }

        const subtotal = cartDetails.reduce((sum, cart) => sum + cart.productId.actualAmt * cart.quantity, 0);
        const discountAmount = discount * 100;
        const taxableAmount = subtotal - discountAmount;

        // BUG FIX: the original computed `tax = taxableAmount * 1.13`, which
        // charges 113% VAT (i.e. more than double the taxable amount) instead
        // of the intended 13% VAT (`taxableAmount * 0.13`).
        const tax = taxableAmount * VAT_RATE;
        const total = taxableAmount + SERVICE_CHARGE + tax;

        const orderObj = await orderSvc.createOrder({
            buyerId: loggedInUser._id,
            subtotal,
            discount: discountAmount,
            tax,
            serviceCharge: SERVICE_CHARGE,
            total,
            orderDate: new Date(),
            status: "new",
            createdBy: loggedInUser._id,
        });

        await Promise.all(
            cartDetails.map((cart) => {
                cart.orderId = orderObj._id;
                cart.price = cart.productId.actualAmt;
                cart.amount = cart.productId.actualAmt * cart.quantity;
                cart.status = "ordered";
                cart.updatedBy = loggedInUser._id;
                return cart.save();
            })
        );

        res.status(201).json(new ApiResponse(orderObj, "Order placed successfully", httpResponseStatus.cart.placeSuccess));
    });

    getMyOrders = asyncHandler(async (req, res) => {
        const loggedInUser = req.loggedInUser;

        if (loggedInUser.role === "seller") {
            const sellerOrders = await orderSvc.findCartByFilter({ orderId: { $ne: null }, seller: loggedInUser._id });
            return res.json(new ApiResponse(sellerOrders, "All orders", httpResponseStatus.order.listSuccess));
        }

        const filter = loggedInUser.role === "customer" ? { buyerId: loggedInUser._id } : {};
        const orders = await orderSvc.getAllOrders(filter);
        res.json(new ApiResponse(orders, "All orders", httpResponseStatus.order.listSuccess));
    });

    createTransaction = asyncHandler(async (req, res) => {
        const orderId = req.params.id;
        const data = { ...req.body, createdBy: req.loggedInUser._id };

        const transaction = await orderSvc.createTransactionSvc(orderId, data);
        res.status(201).json(new ApiResponse(transaction, "Your order has been paid", httpResponseStatus.order.paySuccess));
    });
}

export const orderCtrl = new OrderController();
