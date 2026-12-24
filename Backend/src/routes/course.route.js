import { Router } from "express";
import {
  createCourse,
  deleteCourseDetails,
  getAllPublishedCourses,
  getCourseByUniqueName,
  getCoursesByInstructor,
  updateCourseDetails,
} from "../controller/course.controller.js";
import {
  checkRoleForAdmin,
  checkRoleForInstructor,
  verifyJwt,
} from "../middleware/verifyJwt.js";

const router = Router();

router.route("/create-course").post(verifyJwt,checkRoleForInstructor, createCourse);

router.route("/get-all-course").get(getAllPublishedCourses);

router.route("/get-course-byID/:courseId").get(getCourseByUniqueName);

router
  .route("/get-all-course-instructor/:instructorId")
  .get(verifyJwt, getCoursesByInstructor);

router
  .route("/update-course/:courseId")
  .put(verifyJwt, checkRoleForInstructor, updateCourseDetails);

router
  .route("/delete-course/:courseId")
  .delete(verifyJwt, checkRoleForAdmin, deleteCourseDetails);

export default router;
