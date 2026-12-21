import { Router } from "express";
import { loginUser, registerUser } from "../controller/auth.controller.js"
import { verifyJwt } from "../middleware/verifyJwt.js";
import { getAllInstructorApplications } from "../controller/instructorApplication.controller.js";

const router = Router();

router.route("/register-user").post(registerUser);
router.route("/login-user").post(loginUser);
router.route("/get-all-instructor-application").get(verifyJwt, getAllInstructorApplications);

export default router;