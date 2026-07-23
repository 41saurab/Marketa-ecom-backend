import slugify from "slugify";
import httpResponseCode from "../../constants/httpResponseCode.js";
import httpResponseStatus from "../../constants/httpResponseStatus.js";
import fileUploadService from "../../services/cloudinaryService.js";
import { ApiError } from "../../utilities/ApiError.js";
import { BaseService } from "../../utilities/BaseService.js";
import { brandModel } from "./brandModel.js";

const POPULATE_FIELDS = [
    { path: "createdBy", select: ["_id", "name", "email", "role"] },
    { path: "updatedBy", select: ["_id", "name", "email", "role"] },
];

class BrandService extends BaseService {
    constructor() {
        super(brandModel, POPULATE_FIELDS);
    }

    transformBrandCreateData = async (req) => {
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

        data.image = await fileUploadService.uploadFile(file.path, "/brand");
        data.slug = slugify(data.title, { lower: true });
        data.createdBy = req.loggedInUser._id;
        return data;
    };

    transformBrandUpdateData = async (req, oldValue) => {
        const data = req.body;
        const file = req.file;

        data.image = file ? await fileUploadService.uploadFile(file.path, "/brand") : oldValue.image;
        data.updatedBy = req.loggedInUser._id;
        return data;
    };
}

export const brandSvc = new BrandService();
