import httpResponseStatus from "../../constants/httpResponseStatus.js";
import { productSvc } from "../product/productService.js";
import { ApiResponse } from "../../utilities/ApiResponse.js";
import { asyncHandler } from "../../utilities/asyncHandler.js";
import { BaseController } from "../../utilities/BaseController.js";
import { brandSvc } from "./brandService.js";

class BrandController extends BaseController {
    constructor() {
        super(brandSvc, {
            entityLabel: "Brand",
            statusKeys: httpResponseStatus.brand,
            transformCreate: brandSvc.transformBrandCreateData,
            transformUpdate: brandSvc.transformBrandUpdateData,
            homeLimit: 16,
        });
    }

    detailBySlug = asyncHandler(async (req, res) => {
        const brandDetails = await brandSvc.getSingleDataByFilter({ slug: req.params.slug, status: "active" }, "Brand does not exist");

        const page = +req.query.page || 1;
        const limit = +req.query.limit || 10;
        const skip = (page - 1) * limit;

        let filter = { status: "active", brand: brandDetails._id };
        if (req.query.search) {
            filter = { ...filter, $or: [{ title: new RegExp(req.query.search, "i") }, { description: new RegExp(req.query.search, "i") }] };
        }

        const [totalCount, products] = await Promise.all([productSvc.totalCount(filter), productSvc.listAllData({ limit, skip, filter })]);

        res.json(
            new ApiResponse({ detail: brandDetails, products }, "Brand detail", httpResponseStatus.brand.getForHomeSuccess, {
                page,
                limit,
                totalData: totalCount,
            })
        );
    });
}

export const brandCtrl = new BrandController();
