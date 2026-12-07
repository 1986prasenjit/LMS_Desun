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

  const isPasswordMatch = await existingUser.comparePassword(password);

  if (!isPasswordMatch) {
    throw new ApiError(
      400,
      false,
      "Sorry either EmailId or Password is Incorrect",
    );
  }

  const { accessToken, refreshToken } = await generateAccessAndRefreshToken(
    existingUser._id,
  );

  
});
export { registerUser, loginUser };
