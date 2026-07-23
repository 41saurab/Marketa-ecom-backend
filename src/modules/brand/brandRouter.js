import express from "express";
import { checkLogin } from "../../middlewares/authMiddleware.js";
import { checkPermission } from "../../middlewares/rbacMiddleware.js";
import uploadFile from "../../middlewares/multipartParserMiddleware.js";
import { bodyValidator } from "../../middlewares/requestValidatorMiddleware.js";
import { brandCreateDTO, brandUpdateDTO } from "./brandRequest.js";
import { brandCtrl } from "./brandController.js";

const brandRouter = express.Router();

brandRouter.get("/home-brand", brandCtrl.getForHome);
brandRouter.get("/:slug/by-slug", brandCtrl.detailBySlug);

brandRouter
    .route("/")
    .post(checkLogin, checkPermission(["admin"]), uploadFile().single("image"), bodyValidator(brandCreateDTO), brandCtrl.store)
    .get(checkLogin, checkPermission(["admin", "seller"]), brandCtrl.list);

brandRouter
    .route("/:id")
    .get(checkLogin, checkPermission(["admin"]), brandCtrl.getById)
    .put(checkLogin, checkPermission(["admin"]), uploadFile().single("image"), bodyValidator(brandUpdateDTO), brandCtrl.update)
    .delete(checkLogin, checkPermission(["admin"]), brandCtrl.remove);

export default brandRouter;
