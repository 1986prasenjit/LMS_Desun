import { Course } from "../models/course.model.js";
import { ApiError } from "../utils/apiError.js";
import { ApiResponse } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { generateCourseUniqueID } from "../utils/courseUniqueID.js";

const createCourse = asyncHandler(async (req, res) => {
  const instructorId = req.user._id;
  const { title, description, coursePrice, language } = req.body;

  console.log(`This is Instructor ID ${instructorId}`);

  if (!title || !description || !coursePrice || !language) {
    throw new ApiError(400, "Sorry, all fields are required");
  }

  const isCourseAlreadyExists = await Course.exists({ title, description });

  if (isCourseAlreadyExists) {
    throw new ApiError(400, "Sorry, this Course already exists");
  }

  const courseName = generateCourseUniqueID(title);

  const newlyCreatedCourse = await Course.create({
    title,
    description,
    coursePrice,
    language,
    courseUniqueName: courseName,
    instructor: instructorId,
    statusOfTheCourse: "draft",
  });

  console.log(newlyCreatedCourse);

  if (!newlyCreatedCourse) {
    throw new ApiError(500, "Sorry, Internal Server error");
  }

  return res
    .status(201)
    .json(
      new ApiResponse(
        201,
        newlyCreatedCourse,
        "Congrats the course created successfully",
      ),
    );
});

const getAllPublishedCourses = asyncHandler(async (req, res) => {
  const courses = await Course.find();

  const filteredCourse = courses.filter(
    (items) => items.statusOfTheCourse === "published",
  );

  return res
    .status(200)
    .json(
      new ApiResponse(200, filteredCourse, "All course fetched successfully"),
    );
});

const getCourseByUniqueName = asyncHandler(async (req, res) => {
  const { courseId } = req.params;

  if (!courseId) {
    throw new ApiError(400, "No Course Found with the provided Course Details");
  }

  const inquiredCourse = await Course.findById(courseId);

  if (!inquiredCourse) {
    throw new ApiError(400, "No Course Found with the provided Course Details");
  }

  const courseDetails = {
    courseName: inquiredCourse.title,
    courseDetails: inquiredCourse.description,
  };

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        courseDetails,
        "Course Details Fetched Successfully",
      ),
    );
});

const getCoursesByInstructor = asyncHandler(async (req, res) => {
  const { instructorId } = req.params;

  if (!instructorId) {
    throw new ApiError(404, "Sorry requested Instructor ID not found");
  }

  const instructorInfo = await Course.find({
    instructor: instructorId,
    statusOfTheCourse: "published",
  });
  console.log(instructorInfo);

  if (!instructorInfo) {
    throw new ApiError(404, "Sorry no Instructor found with the mentioned ID");
  }

  const course = await Course.find({
    instructor: instructorId,
    statusOfTheCourse: "published",
  });

  if (!course || course.length === 0) {
    throw new ApiError(404, "No Published course found for this instructor");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, course, "Instructor fetched successfully"));
});

const updateCourseDetails = asyncHandler(async (req, res) => {
  const { courseId } = req.params;

  if (!courseId) {
    throw new ApiError(400, "Course Id is Required to Procced");
  }

  const updatedCourse = await Course.findByIdAndUpdate(
    courseId,
    { $set: req.body },
    { returnDocument: "after" },
  );

  if (!updatedCourse) {
    throw new ApiError(500, "Internal Server Error");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, updatedCourse, "Course Updated Successfully"));
});

const deleteCourseDetails = asyncHandler(async (req, res) => {
  const { courseId } = req.params;

  if (!courseId) {
    throw new ApiError(400, "Course Id is Required to Procced");
  }

  const deletedCourse = await Course.findByIdAndDelete(courseId);

  if (!deletedCourse) {
    throw new ApiError(500, "Internal Server Error");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, deletedCourse, "Course Deleted Successfully"));
});

export {
  createCourse,
  getAllPublishedCourses,
  getCourseByUniqueName,
  getCoursesByInstructor,
  updateCourseDetails,
  deleteCourseDetails,
};
