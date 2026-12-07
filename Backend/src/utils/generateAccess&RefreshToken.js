import { User } from "../models/user.model.js";
import { ApiError } from "./apiError.js";

const generateAccessAndRefreshToken = async function (userId) {
    try {

        const user = await User.findById(userId)

        const refreshToken = await user.generateRefreshToken();

        const accessToken = await user.generateAccessToken();

        user.refreshToken = refreshToken;

        await user.save({ validateBeforeSave: false });

        return { refreshToken, accessToken };
    } catch (error) {
        return res.status(500).json(ApiError(500, false, { error: error?.message || "Error while generating the Tokens" }))
    }
}

export { generateAccessAndRefreshToken }; 