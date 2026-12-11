import { Router } from "express";
import { createCourse, getAllPublishedCourses, getCourseByUniqueName } from "../controller/course.controller.js";

const router = Router();

router.route("/create-course").post(createCourse);

router.route("/get-all-course").get(getAllPublishedCourses);

router.route("/get-course-byID/:courseId").get(getCourseByUniqueName);

export default router;