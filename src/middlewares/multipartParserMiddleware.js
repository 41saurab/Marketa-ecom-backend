import multer from "multer";
import httpResponseCode from "../constants/httpResponseCode.js";
import httpResponseStatus from "../constants/httpResponseStatus.js";
import { ApiError } from "../utilities/ApiError.js";

const IMAGE_EXTENSIONS = ["jpg", "jpeg", "png", "svg", "bmp", "webp"];
const DOC_EXTENSIONS = ["txt", "pdf", "csv", "xlsx", "xls", "json", "ppt"];

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, "./public");
    },
    filename: (req, file, cb) => {
        // Prefix with a timestamp to avoid collisions when two uploads share
        // the same original filename (the original kept the raw filename,
        // so a second "logo.png" upload would silently overwrite the first).
        cb(null, `${Date.now()}-${file.originalname}`);
    },
});

const uploadFile = (filetype = "image") => {
    const fileTypeFilter = (req, file, cb) => {
        const extension = file.originalname.split(".").pop().toLowerCase();
        const allowed = filetype === "image" ? IMAGE_EXTENSIONS : DOC_EXTENSIONS;

        if (allowed.includes(extension)) {
            cb(null, true);
        } else {
            cb(new ApiError({ message: "File format not supported", httpCode: httpResponseCode.BAD_REQUEST, errorCode: httpResponseStatus.validationFailed }));
        }
    };

    return multer({
        storage,
        fileFilter: fileTypeFilter,
        limits: {
            fileSize: 5_000_000,
        },
    });
};

export default uploadFile;
