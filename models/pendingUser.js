
const mongoose = require("mongoose");

const pendingUserSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },

        phone: {
            type: String,
            required: true,
            trim: true
        },

        password: {
            type: String,
            required: true
        },

        emailOTP: {
            type: String,
            required: true
        },

        otpExpires: {
            type: Date,
            required: true
        },

        otpAttempts: {
            type: Number,
            default: 0
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model(
    "PendingUser",
    pendingUserSchema
);
