import { User } from "../models/user.model.js";
import { ApiError } from "../utils/apiError.js";
import jwt from "jsonwebtoken";

async function verifyJwt(req, res, next) {
  try {
    const accessToken =
      req.cookies?.accessToken ||
      req.header("Authorization")?.replace("Bearer ", "");

    console.log(accessToken);

    if (!accessToken) {
      throw new ApiError(400, "Invalid User Info");
    }

    const decodedToken = jwt.verify(
      accessToken,
      process.env.ACCESSTOKEN_SECRET,
    );

    const user = await User.findById(decodedToken.id);

    if (!user) {
      throw new ApiError(400, "Sorry No user find with the particular Id");
    }

    req.user = user;

    next();
  } catch (error) {
    next(
      new ApiError(
        400,
        "Sorry Invalid User Info or Invalid token ",
        error?.message,
      ),
    );
  }
}

async function checkRoleForInstructor(req, res, next) {
  try {
    const { user } = req;

    if (user.role === "instructor") {
      next();
    } else {
      throw new ApiError(403, "Unauthorized User");
    }
  } catch (error) {
    next(error);
  }
}

async function checkRoleForAdmin(req, res, next) {
  try {
    const { user } = req;

    if (user.role === "admin") {
      next();
    } else {
      throw new ApiError(403, "Unauthorized User");
    }
  } catch (error) {
    next(error);
  }
}

export { verifyJwt, checkRoleForInstructor, checkRoleForAdmin };
