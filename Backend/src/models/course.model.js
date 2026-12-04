import { Schema, model } from "mongoose";

const courseSchema = new Schema({
    title: {
        type: String,
        required: true,
        trim: true,
    },
    description: {
        type: String,
        trim: true,
    },
    coursePrice: {
        type: Number,
        default: 0
    },
    slug: {
        type: String,
        required: true,
        trim: true,
        unique: true,
        lowercase: true
    },
    instructor: {
        type: Schema.Types.ObjectId,
        ref: "User"
    },
    thumbnailUrl: {
        type: String,
        required: true,
        trim: true
    },
    difficultyLevel: {
        type: String,
        enum: ["beginner", "intermediate", "advanced"],
        default: "beginner"
    },
    language: {
        type: String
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