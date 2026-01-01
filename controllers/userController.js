// controllers/userController.js

import User from "../models/User.js";
import Resume from "../models/Resume.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

// Generate JWT
const generateToken = (userId) => {
    return jwt.sign(
        { userId },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
    );
};

/* =========================
   REGISTER USER
   POST: /api/users/register
========================= */
export const registerUser = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        // Validate input
        if (!name || !email || !password) {
            return res.status(400).json({
                message: "Missing required fields"
            });
        }

        // Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({
                message: "User already exists"
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create user
        const newUser = await User.create({
            name,
            email,
            password: hashedPassword
        });

        // Generate token
        const token = generateToken(newUser._id);

        // Remove password before sending response
        newUser.password = undefined;

        return res.status(201).json({
            message: "User registered successfully",
            token,
            user: newUser // ✅ IMPORTANT
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};

/* =========================
   LOGIN USER
   POST: /api/users/login
========================= */
export const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Check if user exists
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({
                message: "Invalid email or password"
            });
        }

        // Check password
        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            return res.status(400).json({
                message: "Invalid email or password"
            });
        }

        // Generate token
        const token = generateToken(user._id);

        // Remove password before sending response
        user.password = undefined;

        return res.status(200).json({
            message: "Login successful",
            token,
            user
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};

/* =========================
   GET USER DATA
   GET: /api/user/data
========================= */
export const getUserById = async (req, res) => {
    try {
        // 🔥 FIXED
        const userId = req.userId;

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        user.password = undefined;

        return res.status(200).json({
            user
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};

/* =========================
   GET USER RESUMES
   GET: /api/users/resumes
========================= */
export const getUserResumes = async (req, res) => {
    try {
        // 🔥 FIXED
        const userId = req.userId;

        const resumes = await Resume.find({ userId });

        return res.status(200).json({
            resumes
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};
