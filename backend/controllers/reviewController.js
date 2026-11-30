import mongoose from "mongoose";
import DepartmentApproval from "../models/DepartmentApproval.js";

/**
 * @desc    Get pending department approvals for the logged-in staff member's department
 * @route   GET /api/review/pending
 * @access  Private (Staff only)
 */
export const getPendingApprovals = async (req, res) => {
  try {
    // Get the logged-in staff member's department from req.user (set by protect middleware)
    const staffDepartment = req.user?.department;

    if (!staffDepartment) {
      return res.status(400).json({
        success: false,
        message: "Staff department is not assigned to this user",
      });
    }

    // Find only pending approvals belonging to the staff member's own department
    // Nested populate: DepartmentApproval -> ClearanceApplication -> Student (User)
    const pendingApprovals = await DepartmentApproval.find({
      status: "pending",
      department: staffDepartment,
    })
      .populate({
        path: "application",
        select: "student status submittedAt createdAt updatedAt",
        populate: {
          path: "student",
          select: "name registrationNo",
        },
      })
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: pendingApprovals.length,
      data: pendingApprovals,
    });
  } catch (error) {
    console.error("Get Pending Approvals Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Server error occurred while fetching pending approvals",
    });
  }
};

/**
 * @desc    Review (approve, reject, or request information) a pending department approval
 * @route   PATCH /api/review/:approvalId
 * @access  Private (Staff only)
 */
export const reviewApproval = async (req, res) => {
  try {
    // 1. Identify the logged-in staff member's department from req.user
    const staffDepartment = req.user?.department;

    if (!staffDepartment) {
      return res.status(400).json({
        success: false,
        message: "Staff department is not assigned to this user",
      });
    }

    // 2. Validate approvalId format as a MongoDB ObjectId
    const { approvalId } = req.params;
    if (
      !mongoose.isValidObjectId(approvalId) ||
      !/^[0-9a-fA-F]{24}$/.test(approvalId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid approval ID format",
      });
    }

    // 3. Validate decision and remarks from request body
    const { decision, remarks } = req.body || {};
    const cleanDecision = typeof decision === "string" ? decision.trim() : "";

    const ALLOWED_DECISIONS = ["approved", "rejected", "information_required"];

    if (!ALLOWED_DECISIONS.includes(cleanDecision)) {
      return res.status(400).json({
        success: false,
        message:
          "Decision is required and must be 'approved', 'rejected', or 'information_required'",
      });
    }

    if (remarks !== undefined && remarks !== null && typeof remarks !== "string") {
      return res.status(400).json({
        success: false,
        message: "Remarks must be a string",
      });
    }

    const trimmedRemarks = typeof remarks === "string" ? remarks.trim() : "";

    if (
      ["rejected", "information_required"].includes(cleanDecision) &&
      !trimmedRemarks
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Remarks are required when rejecting an approval or requesting additional information",
      });
    }

    // 4. Find the approval to verify existence, department ownership, and pending status
    const existingApproval = await DepartmentApproval.findById(approvalId);

    if (!existingApproval) {
      return res.status(404).json({
        success: false,
        message: "Department approval not found",
      });
    }

    if (existingApproval.department !== staffDepartment) {
      return res.status(403).json({
        success: false,
        message:
          "Access denied. You can only review approvals belonging to your own department",
      });
    }

    if (existingApproval.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: "This approval has already been reviewed",
      });
    }

    // 5. Perform an atomic conditional update so concurrent requests cannot review twice
    const updatedApproval = await DepartmentApproval.findOneAndUpdate(
      {
        _id: approvalId,
        department: staffDepartment,
        status: "pending",
      },
      {
        $set: {
          status: cleanDecision,
          remarks: trimmedRemarks,
          reviewedBy: req.user._id,
          reviewedAt: new Date(),
        },
      },
      {
        returnDocument: "after",
        runValidators: true,
      }
    );

    if (!updatedApproval) {
      return res.status(400).json({
        success: false,
        message: "This approval has already been reviewed",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Approval reviewed successfully",
      data: updatedApproval,
    });
  } catch (error) {
    console.error("Review Approval Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Server error occurred while reviewing approval",
    });
  }
};





git commit -m "Support information_required decision with mandatory remarks in reviewApproval"
git push -u origin feature/jandal-info-required