import express from "express";
import {
  applyForClearance,
  getMyApplication,
} from "../controllers/applicationController.js";
import { protect, allowRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

/**
 * Application Routes
 * Mounted at: /api/applications
 */

// Submit a new clearance application (Students only)
router.post("/", protect, allowRoles("student"), applyForClearance);

// Get the logged-in student's own clearance application and approvals (Students only)
router.get("/my", protect, allowRoles("student"), getMyApplication);

export default router;
