import { v2 as cloudinary } from "cloudinary";
import fs from "fs";

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLIENT_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});

class FileUploadService {
    static async uploadFile(filePath, dir) {
        try {
            const cloudinaryFile = await cloudinary.uploader.upload(filePath, {
                folder: dir,
                resource_type: "auto",
                unique_filename: true,
            });
            return cloudinaryFile.url;
        } finally {
            // Clean up the local temp file whether the upload succeeded or failed.
            if (fs.existsSync(filePath)) {
                fs.unlinkSync(filePath);
            }
        }
    }
}

export default FileUploadService;
