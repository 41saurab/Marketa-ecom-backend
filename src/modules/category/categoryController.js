import httpResponseStatus from "../../constants/httpResponseStatus.js";
import { productSvc } from "../product/productService.js";
import { ApiResponse } from "../../utilities/ApiResponse.js";
import { asyncHandler } from "../../utilities/asyncHandler.js";
import { BaseController } from "../../utilities/BaseController.js";
import { categorySvc } from "./categoryService.js";

class CategoryController extends BaseController {
    constructor() {
        super(categorySvc, {
            entityLabel: "Category",
            statusKeys: httpResponseStatus.category,
            transformCreate: categorySvc.transformCategoryCreateData,
            transformUpdate: categorySvc.transformCategoryUpdateData,
            homeLimit: 16,
        });
    }

    detailBySlug = asyncHandler(async (req, res) => {
        const catDetail = await categorySvc.getSingleDataByFilter({ slug: req.params.slug, status: "active" }, "Category does not exist");

        const page = +req.query.page || 1;
        const limit = +req.query.limit || 10;
        const skip = (page - 1) * limit;

        let filter = { status: "active", category: catDetail._id };
        if (req.query.search) {
            filter = { ...filter, $or: [{ title: new RegExp(req.query.search, "i") }, { description: new RegExp(req.query.search, "i") }] };
        }

        const [totalCount, products] = await Promise.all([productSvc.totalCount(filter), productSvc.listAllData({ limit, skip, filter })]);

        res.json(
            new ApiResponse({ detail: catDetail, products }, "Category detail", httpResponseStatus.category.getForHomeSuccess, {
                page,
                limit,
                totalData: totalCount,
            })
        );
    });
}

export const categoryCtrl = new CategoryController();
