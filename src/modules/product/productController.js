import httpResponseStatus from "../../constants/httpResponseStatus.js";
import { ApiResponse } from "../../utilities/ApiResponse.js";
import { asyncHandler } from "../../utilities/asyncHandler.js";
import { productSvc } from "./productService.js";

class ProductController {
    store = asyncHandler(async (req, res) => {
        const data = await productSvc.transformProductCreateData(req);
        const productObj = await productSvc.create(data);
        res.status(201).json(new ApiResponse(productObj, "Product created successfully", httpResponseStatus.product.createSuccess));
    });

    list = asyncHandler(async (req, res) => {
        const page = +req.query.page || 1;
        const limit = +req.query.limit || 10;
        const skip = (page - 1) * limit;

        let filter = {};
        if (req.query.keyword) {
            filter = { $or: [{ title: new RegExp(req.query.keyword, "i") }, { description: new RegExp(req.query.keyword, "i") }] };
        }

        const [data, totalCount] = await Promise.all([productSvc.listAllData({ limit, skip, filter }), productSvc.totalCount(filter)]);

        res.json(new ApiResponse(data, "Products retrieved successfully", httpResponseStatus.product.listAllSuccess, { page, limit, totalData: totalCount }));
    });

    getById = asyncHandler(async (req, res) => {
        const data = await productSvc.getDataById(req.params.id, "Product does not exist");
        res.json(new ApiResponse(data, "Product detail", httpResponseStatus.product.getByIdSuccess));
    });

    update = asyncHandler(async (req, res) => {
        const existing = await productSvc.getDataById(req.params.id, "Product does not exist");
        const data = await productSvc.transformProductUpdateData(req, existing);
        const updated = await productSvc.updateById(req.params.id, data, "Product not updated.", httpResponseStatus.product.updateError);
        res.json(new ApiResponse(updated, "Product updated successfully", httpResponseStatus.product.updateSuccess));
    });

    remove = asyncHandler(async (req, res) => {
        await productSvc.getDataById(req.params.id, "Product does not exist");
        const deleted = await productSvc.deleteById(req.params.id, "Product not deleted.", httpResponseStatus.product.deleteError);
        res.json(new ApiResponse(deleted, "Product deleted successfully", httpResponseStatus.product.deleteSuccess));
    });

    getForHome = asyncHandler(async (req, res) => {
        const data = await productSvc.listAllData({ limit: 16, skip: 0, filter: { status: "active" } });
        res.json(new ApiResponse(data, "Products retrieved successfully", httpResponseStatus.product.getForHomeSuccess));
    });

    getDetailBySlug = asyncHandler(async (req, res) => {
        const productDetail = await productSvc.getSingleDataByFilter({ slug: req.params.slug, status: "active" }, "Product does not exist");

        const related = await productSvc.listAllData({
            skip: 0,
            limit: 8,
            filter: {
                slug: { $ne: req.params.slug },
                status: "active",
                category: productDetail?.category?._id,
            },
        });

        res.json(new ApiResponse({ detail: productDetail, related }, "Product detail", httpResponseStatus.product.getByIdSuccess));
    });

    getProductsBySeller = asyncHandler(async (req, res) => {
        const { sellerId } = req.params;
        const page = +req.query.page || 1;
        const limit = +req.query.limit || 10;
        const skip = (page - 1) * limit;

        let filter = {};
        if (req.query.keyword) {
            filter = { $or: [{ title: new RegExp(req.query.keyword, "i") }, { description: new RegExp(req.query.keyword, "i") }] };
        }

        const products = await productSvc.getProductsBySeller(sellerId, { limit, skip, filter });

        res.json(new ApiResponse(products, "Products retrieved successfully", httpResponseStatus.product.listAllSuccess, { page, limit }));
    });
}

export const productCtrl = new ProductController();
