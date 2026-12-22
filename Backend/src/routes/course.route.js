import { Router } from "express";
import { createCourse, getAllPublishedCourses, getCourseByUniqueName, getCoursesByInstructor } from "../controller/course.controller.js";
import { verifyJwt } from "../middleware/verifyJwt.js";

const router = Router();

router.route("/create-course").post(verifyJwt, createCourse);

router.route("/get-all-course").get(getAllPublishedCourses);

router.route("/get-course-byID/:courseId").get(getCourseByUniqueName);

router.route("/get-all-course-instructor/:instructorId").get(verifyJwt, getCoursesByInstructor);

export default router;