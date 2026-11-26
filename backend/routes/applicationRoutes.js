import express from "express";
import { applyForClearance } from "../controllers/applicationController.js";
import { protect, allowRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

/**
 * Application Routes
 * Mounted at: /api/applications
 */

// Submit a new clearance application (Students only)
router.post("/", protect, allowRoles("student"), applyForClearance);

export default router;
