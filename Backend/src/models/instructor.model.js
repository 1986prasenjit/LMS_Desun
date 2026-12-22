import { Schema, model } from "mongoose";


const instructorApplicationSchema = new Schema({
    user: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true,
        index: true
    },
    publishedCourseByInstructor: {
        type: Schema.Types.ObjectId,
        ref: "Course",
        index: true
    },
    bio: {
        type: String,
        required: true,
        trim: true,
    },
    expertise: {
        type: String,
        required: true,
        trim: true,
    },
    experience: {
        type: String,
        required: true,
        trim: true,
    },
    portfolioUrl: {
        type: String,
        required: true,
        trim: true,
    },
    status: {
        type: String,
        enum: ["pending", "approved", "rejected"],
        default: "pending",
    },
    rejectionReason: {
        type: String,
        trim: true,
    },
    reviewedBy: {
        type: Schema.Types.ObjectId,
        ref: "User",
    },
    reviewedAt: {
        type: Date,
    },
}, { timestamps: true });


const InstructorApplication = model("InstructorApplication", instructorApplicationSchema);

export {InstructorApplication};