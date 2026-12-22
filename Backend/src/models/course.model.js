import { Schema, model } from "mongoose";

const courseSchema = new Schema({
    title: {
        type: String,
        required: true,
        trim: true,
    },
    courseUniqueName: {
        type: String,
        trim:true,
        unique: true
    },
    description: {
        type: String,
        trim: true,
        required: true,

    },
    coursePrice: {
        type: Number,
        default: 0,
        required: true,

    },
    // slug: {
    //     type: String,
    //     required: true,
    //     trim: true,
    //     unique: true,
    //     lowercase: true
    // },
    instructor: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    thumbnailUrl: {
        type: String,
        trim: true
    },
    difficultyLevel: {
        type: String,
        enum: ["beginner", "intermediate", "advanced"],
        default: "beginner"
    },
    language: {
        type: String,
        required: true,
    },
    publishedAt: {
        type: Date
    },
    validityDates: {
        type: Number,
        default: 365
    },
    statusOfTheCourse: {
        type: String,
        enum: ["draft", "pending", "published", "rejected"],
        default: "draft"
    },
    courseVerification: {
        type: Boolean
    },
    rejectionReason: {
        type: String
    },
    prerequisite: {
        type: String
    },
    averageRating: {
        type: Number,
        default: 0
    }
}, { timestamps: true });

const Course = model("Course", courseSchema);

export { Course };