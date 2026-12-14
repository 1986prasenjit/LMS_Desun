import { Course } from "../models/course.model.js";
import { ApiError } from "../utils/apiError.js";
import { ApiResponse } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { generateCourseUniqueID } from "../utils/courseUniqueID.js";

const createCourse = asyncHandler(async (req, res) => {
    const { title, description, coursePrice, language } = req.body;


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
    })

    if (!newlyCreatedCourse) {
        throw new ApiError(500, "Sorry, Internal Server error");
    }

    return res
        .status(201)
        .json(new ApiResponse(201, newlyCreatedCourse, "Congrats the course created successfully"));
})

const getAllPublishedCourses = asyncHandler(async (req, res) => {
    const courses = await Course.find();

    const filteredCourse = courses.filter((items) => items.statusOfTheCourse === "published");

    return res
        .status(200)
        .json(new ApiResponse(200, filteredCourse, "All course fetched successfully"))

})

const getCourseByUniqueName = asyncHandler(async (req, res) => {

    const { courseId } = req.params;

    if (!courseId) {
        throw new ApiError(400, "No Course Found with the provided Course Details")
    }

    const inquiredCourse = await Course.findById(courseId);

    if (!inquiredCourse) {
        throw new ApiError(400, "No Course Found with the provided Course Details")
    }

    const courseDetails = {
        courseName: inquiredCourse.title,
        courseDetails: inquiredCourse.description,
    }

    return res
        .status(200)
        .json(
            new ApiResponse(200, courseDetails, "Course Details Fetched Successfully")
        )

})


export { createCourse, getAllPublishedCourses, getCourseByUniqueName }