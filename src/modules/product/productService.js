import slugify from "slugify";
import fileUploadService from "../../services/cloudinaryService.js";
import { BaseService } from "../../utilities/BaseService.js";
import { productModel } from "./productModel.js";

const POPULATE_FIELDS = [
    { path: "category", select: ["_id", "title", "slug"] },
    { path: "brand", select: ["_id", "title", "slug"] },
    { path: "seller", select: ["_id", "name", "email", "role"] },
    { path: "createdBy", select: ["_id", "name", "email", "role"] },
    { path: "updatedBy", select: ["_id", "name", "email", "role"] },
];

class ProductService extends BaseService {
    constructor() {
        super(productModel, POPULATE_FIELDS);
    }

    /** Shared upload + pricing logic for both create and update transforms. */
    #applyCommonFields = async (req, data, existingImages = []) => {
        const files = req.files;

        if (files && files.length > 0) {
            const uploaded = await Promise.all(files.map((file) => fileUploadService.uploadFile(file.path, "/product")));
            data.images = uploaded;
        } else {
            data.images = existingImages;
        }

        data.category = data.category || null;
        data.brand = data.brand || null;

        if (req.loggedInUser.role === "seller") {
            data.seller = req.loggedInUser._id;
        } else if (req.loggedInUser.role === "admin" && !data.seller) {
            data.seller = null;
        }

        // NOTE: kept from the original - price is stored in paisa/cents
        // (multiplied by 100) and actualAmt is the discounted price in the
        // same unit.
        data.price = data.price * 100;
        data.actualAmt = data.price - (data.price * data.discount) / 100;

        return data;
    };

    transformProductCreateData = async (req) => {
        const data = await this.#applyCommonFields(req, req.body);
        data.slug = slugify(data.title, { lower: true });
        data.createdBy = req.loggedInUser._id;
        return data;
    };

    transformProductUpdateData = async (req, oldValue) => {
        const data = await this.#applyCommonFields(req, req.body, oldValue.images);
        data.updatedBy = req.loggedInUser._id;
        return data;
    };

    getProductsBySeller = async (sellerId, { limit = 10, skip = 0, filter = {} } = {}) => {
        // BUG FIX: the original queried by `sellerId` even though the schema
        // field is `seller`, so this endpoint never matched any product.
        const query = { seller: sellerId, ...filter };
        return await this.applyPopulate(this.model.find(query).skip(skip).limit(limit));
    };
}

export const productSvc = new ProductService();
