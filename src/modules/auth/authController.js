import bcrypt from "bcryptjs";
import httpResponseCode from "../../constants/httpResponseCode.js";
import httpResponseStatus from "../../constants/httpResponseStatus.js";
import { authSvc } from "./authService.js";
import { ApiError } from "../../utilities/ApiError.js";
import { ApiResponse } from "../../utilities/ApiResponse.js";
import { asyncHandler } from "../../utilities/asyncHandler.js";
import { issueAuthTokens } from "../../utilities/helper.js";

class AuthController {
    register = asyncHandler(async (req, res) => {
        const formattedData = await authSvc.transformCreateUser(req);
        const user = await authSvc.registerUser(formattedData);
        await authSvc.sendActivationEmail(user);

        res.status(201).json(new ApiResponse(user, "Register request", httpResponseStatus.auth.registerSuccess));
    });

    activateUser = asyncHandler(async (req, res) => {
        const { email, otp } = req.body;
        const user = await authSvc.getUserByFilter({ email });

        if (user.status !== "inactive") {
            throw new ApiError({ message: "User already activated!", httpCode: httpResponseCode.BAD_REQUEST, errorCode: httpResponseStatus.auth.alreadyActivated });
        }

        if (user.activationToken !== otp) {
            throw new ApiError({ message: "Incorrect OTP", httpCode: httpResponseCode.BAD_REQUEST, errorCode: httpResponseStatus.auth.incorrectOtp });
        }

        if (Date.now() - user.expiryTime.getTime() > 0) {
            throw new ApiError({ message: "OTP expired", httpCode: httpResponseCode.BAD_REQUEST, errorCode: httpResponseStatus.auth.otpExpired });
        }

        await authSvc.updateUserById(user._id, {
            status: "active",
            expiryTime: null,
            activationToken: null,
        });

        res.json(new ApiResponse(null, "Account activated. Please login to continue.", httpResponseStatus.auth.activateSuccess));
    });

    resendOTP = asyncHandler(async (req, res) => {
        const { email } = req.body;
        const user = await authSvc.getUserByFilter({ email });

        if (user.status !== "inactive") {
            throw new ApiError({ message: "User already activated!", httpCode: httpResponseCode.BAD_REQUEST, errorCode: httpResponseStatus.auth.alreadyActivated });
        }

        const newOTP = authSvc.generateActivationOTP();
        await authSvc.updateUserById(user._id, newOTP);
        await authSvc.reSendActivationEmail({ email: user.email, otp: newOTP.activationToken, name: user.name });

        res.json(new ApiResponse(null, "New OTP code delivered to your email.", httpResponseStatus.auth.resendOtpSuccess));
    });

    login = asyncHandler(async (req, res) => {
        const { email, password } = req.body;
        const user = await authSvc.getUserByFilter({ email });

        if (user.status !== "active") {
            throw new ApiError({ message: "User not activated", httpCode: httpResponseCode.BAD_REQUEST, errorCode: httpResponseStatus.user.notActivate });
        }

        if (!bcrypt.compareSync(password, user.password)) {
            throw new ApiError({ message: "Credential not match", httpCode: httpResponseCode.BAD_REQUEST, errorCode: httpResponseStatus.user.credentialNotMatch });
        }

        const { token, refreshToken } = issueAuthTokens(user._id);

        res.json(
            new ApiResponse(
                {
                    token,
                    refreshToken,
                    detail: {
                        _id: user._id,
                        name: user.name,
                        email: user.email,
                        role: user.role,
                        image: user.image,
                    },
                },
                "Login success.",
                httpResponseStatus.auth.loginSuccess
            )
        );
    });

    getLoggedInUser = (req, res) => {
        res.json(new ApiResponse(req.loggedInUser, "User's profile", httpResponseStatus.auth.profileSuccess));
    };

    refreshToken = (req, res) => {
        const { token, refreshToken } = issueAuthTokens(req.loggedInUser._id);
        res.json(new ApiResponse({ token, refreshToken }, "Refresh token", httpResponseStatus.auth.refreshSuccess));
    };

    getUserList = asyncHandler(async (req, res) => {
        const role = req?.query?.role || null;
        const filter = {
            _id: { $ne: req.loggedInUser._id },
            ...(role ? { role } : {}),
        };

        const listUser = await authSvc.getListOfUsers(filter);
        res.json(new ApiResponse(listUser, "User's list", httpResponseStatus.auth.listSuccess));
    });

    getUserById = asyncHandler(async (req, res) => {
        const user = await authSvc.getUserByFilter({ _id: req.params.id });
        res.json(new ApiResponse(user, "User's profile", httpResponseStatus.auth.profileSuccess));
    });

    updateUserById = asyncHandler(async (req, res) => {
        if (req.loggedInUser._id.toString() !== req.params.id) {
            throw new ApiError({ message: "You are not authorized to update this user.", httpCode: httpResponseCode.ACCESS_DENIED, errorCode: httpResponseStatus.auth.unauthorizedUpdate });
        }

        const existingUser = await authSvc.getUserByFilter({ _id: req.params.id });
        const updatedData = await authSvc.transformUpdateUser(req, existingUser);
        const updatedUser = await authSvc.updateUserById(req.params.id, updatedData);

        res.json(new ApiResponse(updatedUser, "User updated successfully.", httpResponseStatus.auth.updateSuccess));
    });
}

export const authCtrl = new AuthController();
