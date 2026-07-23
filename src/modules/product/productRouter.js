import express from "express";
import { checkLogin } from "../../middlewares/authMiddleware.js";
import { checkPermission } from "../../middlewares/rbacMiddleware.js";
import uploadFile from "../../middlewares/multipartParserMiddleware.js";
import { bodyValidator } from "../../middlewares/requestValidatorMiddleware.js";
import { productCreateDTO, productUpdateDTO } from "./productRequest.js";
import { productCtrl } from "./productController.js";

const productRouter = express.Router();

productRouter.get("/home-product", productCtrl.getForHome);
productRouter.get("/:slug/by-slug", productCtrl.getDetailBySlug);

productRouter
    .route("/")
    .post(checkLogin, checkPermission(["admin", "seller"]), uploadFile().array("images"), bodyValidator(productCreateDTO), productCtrl.store)
    .get(checkLogin, checkPermission(["admin", "seller"]), productCtrl.list);

productRouter
    .route("/:id")
    .get(checkLogin, checkPermission(["admin", "seller"]), productCtrl.getById)
    .put(checkLogin, checkPermission(["admin", "seller"]), uploadFile().array("images"), bodyValidator(productUpdateDTO), productCtrl.update)
    .delete(checkLogin, checkPermission(["admin", "seller"]), productCtrl.remove);

productRouter.get("/seller/:sellerId/products", checkLogin, checkPermission(["admin", "seller"]), productCtrl.getProductsBySeller);

export default productRouter;
