import httpResponseCode from "../../constants/httpResponseCode.js";
import httpResponseStatus from "../../constants/httpResponseStatus.js";
import fileUploadService from "../../services/cloudinaryService.js";
import { ApiError } from "../../utilities/ApiError.js";
import { BaseService } from "../../utilities/BaseService.js";
import { bannerModel } from "./bannerModel.js";

const POPULATE_FIELDS = [
    { path: "createdBy", select: ["_id", "name", "email", "role"] },
    { path: "updatedBy", select: ["_id", "name", "email", "role"] },
];

class BannerService extends BaseService {
    constructor() {
        super(bannerModel, POPULATE_FIELDS);
    }

    transformBannerCreateData = async (req) => {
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

        data.image = await fileUploadService.uploadFile(file.path, "/banner");
        data.createdBy = req.loggedInUser._id;
        return data;
    };

    transformBannerUpdateData = async (req, oldValue) => {
        const data = req.body;
        const file = req.file;

        data.image = file ? await fileUploadService.uploadFile(file.path, "/banner") : oldValue.image;
        data.updatedBy = req.loggedInUser._id;
        return data;
    };
}

export const bannerSvc = new BannerService();
