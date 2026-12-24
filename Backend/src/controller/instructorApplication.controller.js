import nodemailer from "nodemailer";
import { User } from "../models/user.model.js";
import { InstructorApplication } from "../models/instructor.model.js";
import { ApiError } from "../utils/apiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/apiResponse.js";



const requestForIntructorApplication = asyncHandler(async (req, res) => {
    const { bio, expertise, experience, portfolioUrl } = req.body;

    if (!bio || !expertise || !experience || !portfolioUrl) {
        throw new ApiError(400, "All field are required to procced");
    };

    const requestdInstructorAlreadyExits = await InstructorApplication.exists({ user: req.user._id, status: "pending" });

    if (requestdInstructorAlreadyExits) {
        return res
            .status(409)
            .json(
                new ApiError(
                    409,
                    "Sorry, requested Instructor already exists",
                    false
                )
            )
    }

    const instructorInfo = await User.findById(req.user._id);

    const newInstructorApplication = await InstructorApplication.create({
        user: instructorInfo,
        bio,
        expertise,
        experience,
        portfolioUrl
    });

    if (!newInstructorApplication) {
        throw new ApiError(500, "Internal Server Error");
    };

    const transporter = nodemailer.createTransport({
        host: process.env.MAILTRAP_HOST,
        port: process.env.MAILTRAP_PORT,
        secure: false,
        auth: {
            user: process.env.MAILTRAP_USERNAME,
            pass: process.env.MAILTRAP_PASSWORD,
        },
    });

    const emailOption = {
        form: instructorInfo.email,
        to: process.env.MAILTRAP_SENDEMAIL,
        replyto: instructorInfo.email,
        subject: "New Instructor Role Application",

        text: `
            Hello Admin,

            A new instructor application has been submitted and this is 
            the User-ID:- ${instructorInfo._id}

            Applicant Details:

            Name: ${instructorInfo.name}
            Email: ${instructorInfo.email}

            Application Details:

            Bio: ${bio}
            Expertise: ${expertise}
            Experience: ${experience}
            Portfolio: ${portfolioUrl}

            Please review the application from the admin dashboard.

            Best Regards,
            Instructor Application System
      `,
    };

    await transporter.sendMail(emailOption);

    return res.status(200).json(new ApiResponse(200, newInstructorApplication, "Appication Submited Successfully"))
});

const roleApprovedByAdmin = asyncHandler(async (req, res) => {
    const { userId } = req.params;

    if (!userId) {
        throw new ApiError(400, "Sorry Invalid user-id")
    }

    const requestedUser = await User.findById(userId);

    if (!requestedUser) {
        throw new ApiError(400, "Sorry User Info is not valid")
    }

    requestedUser.role = "instructor";

    requestedUser.instructorRequestStatus = "approved";

    await requestedUser.save({ validateBeforeSave: false });

    res.status(200).json(new ApiResponse(200, requestedUser, "Rejected Email"));

})

const roleRejectedByAdmin = asyncHandler(async (req, res) => {
    const { userId } = req.params;

    if (!userId) {
        throw new ApiError(400, "Sorry Invalid user-id")
    }

    const requestedUser = await User.findById(userId);

    if (!requestedUser) {
        throw new ApiError(400, "Sorry User Info is not valid")
    }

    const transporter = nodemailer.createTransport({
        host: process.env.MAILTRAP_HOST,
        port: process.env.MAILTRAP_PORT,
        secure: false,
        auth: {
            user: process.env.MAILTRAP_USERNAME,
            pass: process.env.MAILTRAP_PASSWORD,
        },
    });
    const emailOption = {
        form: process.env.MAILTRAP_SENDEMAIL,
        to: requestedUser.email,
        subject: "Rejection your instructor application",

        text: `
            Hello ${requestedUser.userName},

            Your instructor application has been rejected.Unfortunately your profile is not match for this.

            Applicant Details:

            Name: ${requestedUser.name}
            Email: ${requestedUser.email}

            Application Details:
            Best Regards,
            Admin
      `,
    };

    await transporter.sendMail(emailOption);

    res.status(200).json(new ApiResponse(200, requestedUser, "Rejected Email"));

})

const getAllInstructorApplications = asyncHandler(async (req, res) => {
    const AllProfiles = await User.find({
        instructorRequestStatus: "pending"
    });

    return res
        .status(200)
        .json(new ApiResponse(200, AllProfiles, "All Profiles fetched successfully"))
});
export { requestForIntructorApplication, getAllInstructorApplications, roleApprovedByAdmin, roleRejectedByAdmin };