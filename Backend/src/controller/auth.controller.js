import { User } from "../models/user.model.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/apiError.js";
import { comparePassword, hashPassword } from "../utils/userPassword.js";
import { ApiResponse } from "../utils/apiResponse.js";
import {
  loginUserSchema,
  registerUserSchema,
} from "../validators/auth.validator.js";
import { generateAccessAndRefreshToken } from "../utils/generateAccess&RefreshToken.js";

const registerUser = asyncHandler(async (req, res) => {
  const result = registerUserSchema.safeParse(req.body);

  if (!result.success) {
    const errorMessages = result.error.issues.map((issue) => issue.message);

    throw new ApiError(400, false, errorMessages[0], errorMessages?.message);
  }

  const { userName, email, password } = req.body;

  const existingUser = await User.findOne({ email });

  if (existingUser) {
    throw new ApiError(409, "User already exist in this email");
  }

  const hashedPassword = await hashPassword(password);

  const newUser = await User.create({
    userName,
    email,
    password: hashedPassword,
  });

  if (!newUser) {
    throw new ApiError(500, "Internal server error");
  }

  return res.status(201).json(
    new ApiResponse(201, "User registered and created Successfully", {
      user: newUser,
    }),
  );
});

const loginUser = asyncHandler(async (req, res) => {
  const result = loginUserSchema.safeParse(req.body);

  if (!result.success) {
    const errorMessages = result.error.issues.map((issue) => issue?.message);

    throw new ApiError(400, false, errorMessages[0], errorMessages?.message);
  }

  const { email, password } = req.body;

  const existingUser = await User.findOne({ email });

  if (!existingUser) {
    throw new ApiError(404, false, "No user found from the provided details");
  }

  const isPasswordCorrect = await comparePassword(
    password,
    existingUser.password,
  );

  if (!isPasswordCorrect) {
    throw new ApiError(
      400,
      false,
      "Sorry either EmailId or Password is Incorrect",
    );
  }

  const { accessToken, refreshToken } = await generateAccessAndRefreshToken(
    existingUser._id,
  );

  existingUser.refreshToken = refreshToken;

  await existingUser.save({ validateBeforeSave: false });

  const cookiesOptions = {
    //!Prevents client-side JavaScript (document.cookie) from accessing the cookie (protects against XSS)
    httpOnly: true,

    //!Sends the cookie only over HTTPS (set to false on localhost if not using HTTPS)
    secure: process.env.NODE_ENV === "production",

    //!Controls cross-site cookie behavior to mitigate CSRF attacks:
    //!'strict' -> only sent on same-site requests
    //!'lax'    -> sent on same-site requests and top-level navigations
    //!'none'   -> sent on cross-site requests (requires secure: true)
    sameSite: "strict",

    //! Cookie lifetime in milliseconds (e.g., 7 days) - match this with your refresh token's expiry
    maxAge: 7 * 24 * 60 * 60 * 1000,
  };

  return res
    .status(200)
    .cookie("refreshToken", refreshToken, cookiesOptions)
    .cookie("accessToken", accessToken, cookiesOptions)
    .json(new ApiResponse(200, existingUser, "User Logged in Successfully"));
});

const logoutUser = asyncHandler(async (req, res) => {
  await User.findByIdAndUpdate(
    req.user._id,
    {
      $unset: {
        accessToken: "",
        refreshToken: "",
      },
    },
    {
      runValidators: true,
    },
  );

  const cookiesOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
  };

  return res
    .status(200)
    .clearCookie("accessToken", cookiesOptions)
    .clearCookie("refreshToken", cookiesOptions)
    .json(new ApiResponse(200, {}, "User Logged Out Successfully"));
});

export { registerUser, loginUser, logoutUser };
