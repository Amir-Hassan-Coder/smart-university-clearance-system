import express from "express";
import { getAdminOverview } from "../controllers/adminController.js";
import { protect, allowRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

/**
 * Admin Routes
 * Mounted at: /api/admin
 */

// Get university clearance overview statistics (Admin only)
router.get("/overview", protect, allowRoles("admin"), getAdminOverview);

export default router;
