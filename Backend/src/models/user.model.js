import { Schema, model } from "mongoose";

import crypto from "node:crypto";

const userSchema = new Schema({
    userName: {
        type: String,
        required: [true, "This field is required"],
        trim: true,
    },
    email: {
        type: String,
        required: [true, "This field is required"],
        trim: true,
        unique: true
    },
    password: {
        type: String,
        required: [true, "This field is required"],
        trim: true,
    },
    role: {
        type: String,
        enum: ["Admin", "Instructor", "Student", "User"],
        default: "User"
    },
    forgetPasswordToken: {
        type: String
    },
    forgetPasswordTokenExpiry: {
        type: Date,
    },
    refreshToken: {
        type: String
    }
}, { timestamps: true })


userSchema.methods.generateTemporaryToken = function () {
    const unHashedToken = crypto.randomBytes(20).toString("hex");


    const hashedToken = crypto.createHash("sha256").update(unHashedToken).digest("hex");


    const tokenExpiry = Date.now() + 20 * 60 * 1000;


    return { unHashedToken, hashedToken, tokenExpiry };
}

const User = new model("User", userSchema);

export { User };