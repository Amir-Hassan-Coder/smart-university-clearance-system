import express from "express";
import { getPendingApprovals } from "../controllers/reviewController.js";
import { protect, allowRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

/**
 * Review Routes
 * Mounted at: /api/review
 */

// Get all pending approvals for the logged-in staff member's department (Staff only)
router.get("/pending", protect, allowRoles("staff"), getPendingApprovals);

export default router;
