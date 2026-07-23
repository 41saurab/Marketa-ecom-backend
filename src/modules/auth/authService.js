import bcrypt from "bcryptjs";
import fileUploadService from "../../services/cloudinaryService.js";
import { generateDateTime, generateRandomString } from "../../utilities/helper.js";
import { userModel } from "../user/userModel.js";
import { mailSvc } from "../../services/mailService.js";
import httpResponseCode from "../../constants/httpResponseCode.js";
import httpResponseStatus from "../../constants/httpResponseStatus.js";
import { ApiError } from "../../utilities/ApiError.js";

const ACTIVATION_OTP_VALIDITY_MINUTES = 5;

class AuthService {
    generateActivationOTP = () => ({
        activationToken: generateRandomString(4).toUpperCase(),
        expiryTime: generateDateTime(ACTIVATION_OTP_VALIDITY_MINUTES),
    });

    transformCreateUser = async (req) => {
        const data = req.body;
        const file = req.file;
        const uploadedFile = file ? await fileUploadService.uploadFile(file.path, "/users") : null;

        return {
            name: data.fullName,
            email: data.email,
            role: data.role,
            gender: data.gender,
            address: data.address,
            telephone: data.telephone,
            status: "inactive",
            password: bcrypt.hashSync(data.password, 10),
            image: uploadedFile,
            ...this.generateActivationOTP(),
        };
    };

    transformUpdateUser = async (req, oldValue) => {
        const data = req.body;
        const file = req.file;
        const uploadedFile = file ? await fileUploadService.uploadFile(file.path, "/users") : null;

        return {
            name: data.fullName || oldValue.name,
            email: data.email || oldValue.email,
            role: data.role || oldValue.role,
            gender: data.gender || oldValue.gender,
            address: data.address || oldValue.address,
            telephone: data.telephone || oldValue.telephone,
            password: data.password ? bcrypt.hashSync(data.password, 10) : oldValue.password,
            image: uploadedFile || oldValue.image,
        };
    };

    registerUser = async (data) => {
        const userObj = new userModel(data);
        return await userObj.save();
    };

    sendActivationEmail = async (user) => {
        const msg = `Dear ${user.name}, <br>
        Your account has been successfully created. Please use the following OTP to activate your account. <br>
        Your code is: <br>
        <strong style="color:#ff0000">${user.activationToken}</strong> <br>
        This code is valid only for ${ACTIVATION_OTP_VALIDITY_MINUTES} minutes. <br>
        Regards, <br>
        System Admin <br>
        <small>Please do not reply to this email via mail.</small>`;

        await mailSvc.sendEmail(user.email, "Activate your account", msg);
        return true;
    };

    reSendActivationEmail = async ({ email, otp, name }) => {
        const msg = `Dear ${name}, <br>
        Your new OTP code is: <br>
        <strong style="color:#ff0000">${otp}</strong> <br>
        This code is valid only for ${ACTIVATION_OTP_VALIDITY_MINUTES} minutes. <br>
        Regards, <br>
        System Admin <br>
        <small>Please do not reply to this email via mail.</small>`;

        await mailSvc.sendEmail(email, "Re-activation OTP code.", msg);
        return true;
    };

    getUserByFilter = async (filter) => {
        const user = await userModel.findOne(filter);
        if (!user) {
            throw new ApiError({ message: "User not found", httpCode: httpResponseCode.BAD_REQUEST, errorCode: httpResponseStatus.notFound });
        }
        return user;
    };

    updateUserById = async (userId, updatedData) => {
        const updatedUser = await userModel.findByIdAndUpdate(userId, updatedData, { new: true });
        if (!updatedUser) {
            throw new ApiError({ message: "User not found.", httpCode: httpResponseCode.NOT_FOUND, errorCode: httpResponseStatus.notFound });
        }
        return updatedUser;
    };

    getListOfUsers = async (filter) => {
        return await userModel.find(filter).sort({ name: "asc" });
    };
}

export const authSvc = new AuthService();
