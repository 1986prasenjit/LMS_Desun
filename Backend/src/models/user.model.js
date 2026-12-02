import { Schema, model } from "mongoose";

import crypto from "node:crypto";

import jwt from "jsonwebtoken";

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
        unique: true,
        lowercase: true
    },
    password: {
        type: String,
        required: [true, "This field is required"],
        trim: true,
        select: false
    },
    isEmailVerified: {
        type: Boolean,
        default: false,
    },
    emailVerificationToken: {
        type: String,
        select: false
    },
    emailVerificationTokenExpiry: {
        type: Date
    },
    role: {
        type: String,
        enum: ["admin", "instructor", "student"],
        default: "student",
        index: true
    },
    forgetPasswordToken: {
        type: String,
        select: false
    },
    forgetPasswordTokenExpiry: {
        type: Date,
    },
    refreshToken: {
        type: String,
        select: false
    },
    instructorRequestStatus: {
        type: String,
        enum: ["none", "pending", "approved", "rejected"],
        default: "none",
        index: true
    },
    isActive: {
        type: Boolean,
        default: true
    },
    suspended: {
        type: Boolean,
        default: false
    }
}, { timestamps: true })


userSchema.methods.generateTemporaryToken = function () {
    const unHashedToken = crypto.randomBytes(20).toString("hex");


    const hashedToken = crypto.createHash("sha256").update(unHashedToken).digest("hex");


    const tokenExpiry = Date.now() + 20 * 60 * 1000;


    return { unHashedToken, hashedToken, tokenExpiry };
}

userSchema.methods.generateAccessToken = function () {
    return jwt.sign({
        id: this._id,
        role: this.role
    },
        process.env.ACCESSTOKEN_SECRET,
        {
            expiresIn: process.env.ACCESSTOKEN_EXPIRY,
        }
    )
}

userSchema.methods.generateRefreshToken = function () {
    return jwt.sign({
        id: this._id,
        role: this.role
    },
        process.env.REFRESHTOKEN_SECRET,
        {
            expiresIn: process.env.REFRESHTOKEN_EXPIRY,
        }
    )
}

const User = model("User", userSchema);

export { User };