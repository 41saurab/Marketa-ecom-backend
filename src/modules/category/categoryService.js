import slugify from "slugify";
import httpResponseCode from "../../constants/httpResponseCode.js";
import httpResponseStatus from "../../constants/httpResponseStatus.js";
import fileUploadService from "../../services/cloudinaryService.js";
import { ApiError } from "../../utilities/ApiError.js";
import { BaseService } from "../../utilities/BaseService.js";
import { categoryModel } from "./categoryModel.js";

const POPULATE_FIELDS = [
    { path: "parentId", select: ["_id", "title", "slug"] },
    { path: "createdBy", select: ["_id", "name", "email", "role"] },
    { path: "updatedBy", select: ["_id", "name", "email", "role"] },
];

class CategoryService extends BaseService {
    constructor() {
        super(categoryModel, POPULATE_FIELDS);
    }

    transformCategoryCreateData = async (req) => {
        const data = req.body;
        const file = req.file;

        if (!file) {
            throw new ApiError({
                message: "Image is required",
                httpCode: httpResponseCode.BAD_REQUEST,
                errorCode: httpResponseStatus.validationFailed,
                detail: { image: "Image is required." },
            });
        }

        data.parentId = data.parentId || null;
        data.image = await fileUploadService.uploadFile(file.path, "/category");
        data.slug = slugify(data.title, { lower: true });
        data.createdBy = req.loggedInUser._id;
        return data;
    };

    transformCategoryUpdateData = async (req, oldValue) => {
        const data = req.body;
        const file = req.file;

        data.image = file ? await fileUploadService.uploadFile(file.path, "/category") : oldValue.image;
        data.parentId = data.parentId || null;
        data.updatedBy = req.loggedInUser._id;
        return data;
    };
}

export const categorySvc = new CategoryService();
