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
        throw new ApiError(409, "This requestd Instructor already exists");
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

            A new instructor application has been submitted.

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




export { requestForIntructorApplication };