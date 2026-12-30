
const express = require("express");
const bcrypt = require("bcryptjs");
const User = require("../models/user");

const router = express.Router();

// REGISTER
router.post("/register", async (req, res) => {
    try {
        const { name, phone, password, confirmPassword } = req.body;

        if (!name || !phone || !password || !confirmPassword) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 6 characters"
            });
        }

        if (password !== confirmPassword) {
            return res.status(400).json({
                success: false,
                message: "Passwords do not match"
            });
        }

        const cleanPhone = phone.trim();

        const existingUser = await User.findOne({
            phone: cleanPhone
        });

        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: "Phone number already registered"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = new User({
            name,
            phone: cleanPhone,
            password: hashedPassword
        });

        await newUser.save();

        res.status(201).json({
            success: true,
            message: "Registration successful! Please login."
        });

    } catch (error) {
        console.log("Registration Error:", error);

        res.status(500).json({
            success: false,
            message: "Registration failed"
        });
    }
});

// LOGIN
router.post("/login", async (req, res) => {
    try {
        const { phone, password } = req.body;

        if (!phone || !password) {
            return res.status(400).json({
                success: false,
                message: "Phone and password required"
            });
        }

        const user = await User.findOne({
            phone: phone.trim()
        });

        if (!user) {
            return res.status(400).json({
                success: false,
                message: "Invalid phone or password"
            });
        }

        const isMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!isMatch) {
            return res.status(400).json({
                success: false,
                message: "Invalid phone or password"
            });
        }

        res.json({
            success: true,
            message: "Login successful",
            user: {
                id: user._id,
                name: user.name,
                phone: user.phone
            }
        });

    } catch (error) {
        console.log("Login Error:", error);

        res.status(500).json({
            success: false,
            message: "Login failed"
        });
    }
});

module.exports = router;
