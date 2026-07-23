import express from "express";
import { checkLogin } from "../../middlewares/authMiddleware.js";
import { checkPermission } from "../../middlewares/rbacMiddleware.js";
import { bodyValidator } from "../../middlewares/requestValidatorMiddleware.js";
import { addToCartDTO, checkoutDTO, removeFromCartDTO, transactionDTO } from "./orderRequest.js";
import { orderCtrl } from "./orderController.js";

const orderRouter = express.Router();

orderRouter.post("/cart/add", checkLogin, checkPermission(["customer"]), bodyValidator(addToCartDTO), orderCtrl.addToCart);
orderRouter.get("/cart", checkLogin, orderCtrl.viewAllCartItems);
orderRouter.post("/cart/remove", checkLogin, checkPermission(["customer"]), bodyValidator(removeFromCartDTO), orderCtrl.removeFromCart);
orderRouter.post("/checkout", checkLogin, checkPermission(["customer"]), bodyValidator(checkoutDTO), orderCtrl.checkout);

orderRouter.get("/", checkLogin, orderCtrl.getMyOrders);
orderRouter.post("/:id/pay", checkLogin, checkPermission(["customer"]), bodyValidator(transactionDTO), orderCtrl.createTransaction);

export default orderRouter;
