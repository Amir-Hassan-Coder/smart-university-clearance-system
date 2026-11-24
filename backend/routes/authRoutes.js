import express from "express";
import { register, login, getMe } from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

/**
 * Authentication Routes
 * Mounted at: /api/auth
 */

// Route to register a new student or staff user
router.post("/register", register);

// Route to authenticate user and receive a JWT token
router.post("/login", login);

// Route to get profile of the currently logged-in user (Protected)
router.get("/me", protect, getMe);

export default router;
