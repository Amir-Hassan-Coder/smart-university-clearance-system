import express from "express";
import {
  applyForClearance,
  getMyApplication,
  respondToApproval,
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

// Respond to a department's request for additional information (Students only)
router.patch(
  "/approvals/:approvalId/respond",
  protect,
  allowRoles("student"),
  respondToApproval
);

export default router;
