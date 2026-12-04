import { Schema, model } from "mongoose";

const modulesSchema = new Schema({
    moduleTitle: {
        type: String,
        required: true,
        trim: true
    },
    courseId: {
        type: Schema.Types.ObjectId,
        ref: "Course",
        required: true,
        index: true,
    },
    position: {
        type: Number,
        required: true,
        default: 0,
    }
}, { timestamps: true })

const Module = model("Module", modulesSchema);

export { Module }