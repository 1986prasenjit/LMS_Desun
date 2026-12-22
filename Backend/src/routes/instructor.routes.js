import { Router } from "express";
import { getAllInstructorApplications, requestForIntructorApplication, roleApprovedByAdmin, roleRejectedByAdmin } from "../controller/instructorApplication.controller.js";
import { verifyJwt } from "../middleware/verifyJwt.js";
import { getCoursesByInstructor } from "../controller/course.controller.js";

const router = Router();

router.route("/instructor-application").post(verifyJwt, requestForIntructorApplication);
router.route("/instructor-role-update/:userId").patch(verifyJwt, roleApprovedByAdmin);
router.route("/instructor-role-reject/:userId").post(roleRejectedByAdmin);
router.route("/get-all-instructor-application").get(verifyJwt, getAllInstructorApplications);


export default router;