import mongoose from "mongoose";
import DEPARTMENTS from "../config/departments.js";
import ClearanceApplication from "../models/ClearanceApplication.js";
import DepartmentApproval from "../models/DepartmentApproval.js";

/**
 * Recalculates and updates a ClearanceApplication's status based on
 * the current statuses of all five associated DepartmentApproval records.
 *
 * Rules:
 * 1. All 5 approvals are "approved"                -> "cleared"
 * 2. At least 1 approval is not "pending" (and not all 5 approved) -> "in_progress"
 * 3. All 5 approvals are "pending"                 -> "pending"
 */
export const updateApplicationStatus = async (applicationId) => {
  try {
    if (!applicationId || !mongoose.isValidObjectId(applicationId)) {
      throw new Error("Invalid or missing applicationId");
    }

    // Fetch all DepartmentApproval statuses linked to this ClearanceApplication
    const approvals = await DepartmentApproval.find({
      application: applicationId,
    }).select("status");

    // Safety check: do not calculate or mark as cleared if no approvals exist
    if (approvals.length === 0) {
      console.warn(
        `No DepartmentApproval records found for application ${applicationId}`
      );
      return null;
    }

    const expectedCount = DEPARTMENTS.length;
    const hasCompleteApprovals = approvals.length === expectedCount;

    if (!hasCompleteApprovals) {
      console.warn(
        `Expected ${expectedCount} DepartmentApproval records for application ${applicationId}, found ${approvals.length}`
      );
    }

    // Calculate application status using the three exact rules
    const allFiveApproved =
      hasCompleteApprovals &&
      approvals.every((approval) => approval.status === "approved");

    const allPending = approvals.every(
      (approval) => approval.status === "pending"
    );

    let calculatedStatus = "in_progress";

    if (allFiveApproved) {
      calculatedStatus = "cleared";
    } else if (allPending) {
      calculatedStatus = "pending";
    }

    // Find the corresponding ClearanceApplication and save the updated status
    const application = await ClearanceApplication.findById(applicationId);

    if (!application) {
      console.warn(`ClearanceApplication ${applicationId} not found`);
      return null;
    }

    application.status = calculatedStatus;
    await application.save();

    return application;
  } catch (error) {
    console.error("Update Application Status Error:", error.message);
    throw error;
  }
};

export default updateApplicationStatus;
