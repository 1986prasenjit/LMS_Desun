import { Schema, model } from "mongoose";


const lessonsSchema = new Schema({
    lessonsTitle: {
        type: String,
        required: true,
    },
    videoURL: {
        type: String,
        required: true
    },
    videoLength: {
        type: Number,
        required: true,
    },
    moduleId: {
        type: Schema.Types.ObjectId,
        ref: "Module",
        required: true,
        index: true
    },
    position: {
        type: Number,
        required: true,
        default: 0,
    }
});


const Lesson = model("Lesson", lessonsSchema);

export { Lesson };