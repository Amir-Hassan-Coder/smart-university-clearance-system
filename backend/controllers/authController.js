import jwt from "jsonwebtoken";
import User, { ALLOWED_DEPARTMENTS, ALLOWED_ROLES } from "../models/User.js";

/**
 * Helper function to generate JWT Token
 * Payload includes user ID and role
 * Expiration is set to 7 days
 */
const generateToken = (userId, role) => {
  return jwt.sign({ id: userId, role }, process.env.JWT_SECRET, {
    expiresIn: "100d",
  });
};

// Helper to build a safe user payload without the password field
const formatSafeUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  registrationNo: user.registrationNo,
  department: user.department,
  createdAt: user.createdAt,
});

/**
 * @desc    Register a new user (Student or Staff)
 * @route   POST /api/auth/register
 * @access  Public
 */
export const register = async (req, res) => {
  try {
    const { name, email, password, registrationNo } = req.body || {};

    // 1. Validate required basic fields
    if (!name || !name.trim() || !email || !email.trim() || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide name, email, and password",
      });
    }

    // 2. Validate email format and password length
    const normalizedEmail = email.trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email address",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters long",
      });
    }

    // 3. Enforce student role and validate student registration number
    // Public registration ignores any client-supplied role or department
    if (!registrationNo || registrationNo.trim() === "") {
      return res.status(400).json({
        success: false,
        message: "Registration number is required for students",
      });
    }

    // 4. Check if user with this email already exists
    const existingUser = await User.findOne({ email: normalizedEmail });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "A user with this email already exists",
      });
    }

    // 5. Create the user in MongoDB (password is hashed by Mongoose pre-save hook)
    const newUser = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
      role: "student",
      registrationNo: registrationNo.trim(),
    });

    // 6. Return success response without exposing password
    return res.status(201).json({
      success: true,
      message: "User registered successfully",
      user: formatSafeUser(newUser),
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      const firstMessage =
        Object.values(error.errors)[0]?.message || "Validation failed";
      return res.status(400).json({
        success: false,
        message: firstMessage,
      });
    }

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "A user with this email already exists",
      });
    }

    console.error("Register Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Server error occurred during registration",
    });
  }
};

/**
 * @desc    Authenticate existing user and get token
 * @route   POST /api/auth/login
 * @access  Public
 */
export const login = async (req, res) => {
  try {
    const { email, password } = req.body || {};

    // 1. Validate email and password inputs
    if (!email || !email.trim() || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide both email and password",
      });
    }

    // 2. Find user by email and include password (since select: false in schema)
    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail }).select(
      "+password"
    );

    // 3. Verify user exists and password matches hashed password
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    if (!process.env.JWT_SECRET) {
      return res.status(500).json({
        success: false,
        message: "Server configuration error: JWT_SECRET is not defined",
      });
    }

    // 4. Generate JWT Token
    const token = generateToken(user._id, user.role);

    // 5. Return token and safe user information (excluding password)
    return res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      user: formatSafeUser(user),
    });
  } catch (error) {
    console.error("Login Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Server error occurred during login",
    });
  }
};

/**
 * @desc    Get currently authenticated user's profile
 * @route   GET /api/auth/me
 * @access  Private (Requires JWT token)
 */
export const getMe = async (req, res) => {
  try {
    if (!req.user || !req.user._id) {
      return res.status(401).json({
        success: false,
        message: "Not authorized",
      });
    }

    // req.user is set by the authMiddleware (protect)
    const user = await User.findById(req.user._id).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      user: formatSafeUser(user),
    });
  } catch (error) {
    console.error("GetMe Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Server error occurred while fetching user profile",
    });
  }
};
