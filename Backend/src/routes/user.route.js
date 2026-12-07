import { Router } from "express";
import { registerUser } from "../controller/auth.controller.js"

const router = Router();

router.route("/register-user").post(registerUser);

export default router;