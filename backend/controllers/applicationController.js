import mongoose from "mongoose";
import DEPARTMENTS from "../config/departments.js";
import ClearanceApplication from "../models/ClearanceApplication.js";
import DepartmentApproval from "../models/DepartmentApproval.js";
import updateApplicationStatus from "../utils/updateApplicationStatus.js";

// In-memory guard to prevent duplicate submissions from concurrent requests
// by the same student within this server process.
const activeSubmissions = new Set();

/**
 * Checks if a Mongoose error occurred because the connected MongoDB server
 * does not support multi-document transactions (e.g. a standalone instance).
 */
const isTransactionUnsupportedError = (error) => {
  const message = error?.message || "";
  return (
    error?.code === 20 ||
    message.includes("Transaction numbers are only allowed") ||
    message.includes("transactions are not supported") ||
    message.includes("Sessions are not supported")
  );
};

/**
 * Builds the 5 initial pending department approval objects for an application.
 */
const buildApprovalsData = (applicationId) =>
  DEPARTMENTS.map((department) => ({
    application: applicationId,
    department,
    status: "pending",
  }));

/**
 * Creates the application and its 5 department approvals inside a MongoDB transaction.
 */
const createWithTransaction = async (studentId) => {
  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    // Check if the student already has an application that is not cleared
    const existingActiveApplication = await ClearanceApplication.findOne({
      student: studentId,
      status: { $ne: "cleared" },
    }).session(session);

    if (existingActiveApplication) {
      await session.abortTransaction();
      return { duplicate: true };
    }

    // Create 1 ClearanceApplication document inside the transaction
    const [application] = await ClearanceApplication.create(
      [{ student: studentId }],
      { session }
    );

    // Create 5 DepartmentApproval documents (all initially pending) inside the transaction
    const approvalsData = buildApprovalsData(application._id);
    const approvals = await DepartmentApproval.insertMany(approvalsData, {
      session,
    });

    if (approvals.length !== DEPARTMENTS.length) {
      throw new Error("Failed to create all required department approvals");
    }

    await session.commitTransaction();
    return { duplicate: false, application, approvals };
  } catch (error) {
    if (session.inTransaction()) {
      await session.abortTransaction();
    }
    throw error;
  } finally {
    await session.endSession();
  }
};

/**
 * Fallback creation strategy when MongoDB transactions are unavailable.
 * Deletes the newly created application if creating the 5 approvals fails.
 */
const createWithFallbackRollback = async (studentId) => {
  const existingActiveApplication = await ClearanceApplication.findOne({
    student: studentId,
    status: { $ne: "cleared" },
  });

  if (existingActiveApplication) {
    return { duplicate: true };
  }

  const application = await ClearanceApplication.create({
    student: studentId,
  });

  try {
    const approvalsData = buildApprovalsData(application._id);
    const approvals = await DepartmentApproval.insertMany(approvalsData);

    if (approvals.length !== DEPARTMENTS.length) {
      throw new Error("Failed to create all required department approvals");
    }

    return { duplicate: false, application, approvals };
  } catch (approvalError) {
    // Roll back partial records so no incomplete application remains
    try {
      await DepartmentApproval.deleteMany({ application: application._id });
      await ClearanceApplication.deleteOne({ _id: application._id });
    } catch (rollbackError) {
      console.error("Rollback Error:", rollbackError.message);
    }

    throw approvalError;
  }
};

/**
 * @desc    Submit a new student clearance application
 * @route   POST /api/applications
 * @access  Private (Student only)
 */
export const applyForClearance = async (req, res) => {
  // Identify the logged-in student from req.user (never from req.body)
  if (!req.user || !req.user._id) {
    return res.status(401).json({
      success: false,
      message: "Not authorized, user no longer exists",
    });
  }

  if (req.user.role !== "student") {
    return res.status(403).json({
      success: false,
      message: `Access denied. Role '${req.user.role}' is not authorized to access this resource`,
    });
  }

  const studentId = req.user._id;
  const studentKey = studentId.toString();

  // Prevent concurrent duplicate requests from the same student
  if (activeSubmissions.has(studentKey)) {
    return res.status(400).json({
      success: false,
      message: "You already have an active clearance application.",
    });
  }

  activeSubmissions.add(studentKey);

  try {
    let result;

    try {
      result = await createWithTransaction(studentId);
    } catch (error) {
      // Fall back to manual rollback only if the DB server does not support transactions
      if (isTransactionUnsupportedError(error)) {
        result = await createWithFallbackRollback(studentId);
      } else {
        throw error;
      }
    }

    if (result.duplicate) {
      return res.status(400).json({
        success: false,
        message: "You already have an active clearance application.",
      });
    }

    return res.status(201).json({
      success: true,
      message: "Clearance application submitted successfully",
      application: result.application,
      approvals: result.approvals,
    });
  } catch (error) {
    console.error("Apply For Clearance Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Server error occurred while submitting clearance application",
    });
  } finally {
    activeSubmissions.delete(studentKey);
  }
};

/**
 * @desc    Get the logged-in student's clearance application and department approvals
 * @route   GET /api/applications/my
 * @access  Private (Student only)
 */
export const getMyApplication = async (req, res) => {
  // Identify the logged-in student strictly from req.user (set by protect middleware)
  if (!req.user || !req.user._id) {
    return res.status(401).json({
      success: false,
      message: "Not authorized, user no longer exists",
    });
  }

  if (req.user.role !== "student") {
    return res.status(403).json({
      success: false,
      message: `Access denied. Role '${req.user.role}' is not authorized to access this resource`,
    });
  }

  try {
    // Find the student's clearance application (latest one if multiple exist)
    const application = await ClearanceApplication.findOne({
      student: req.user._id,
    })
      .sort({ createdAt: -1 })
      .select("_id status submittedAt createdAt updatedAt")
      .lean();

    // Return 404 if the student has not submitted an application yet
    if (!application) {
      return res.status(404).json({
        success: false,
        message: "No application found",
      });
    }

    // Retrieve existing department approval records for this application
    // Only select the required non-sensitive fields: _id, department, status, remarks, studentResponse, reviewedAt
    const approvalRecords = await DepartmentApproval.find({
      application: application._id,
    })
      .select("_id department status remarks studentResponse reviewedAt")
      .lean();

    // Format approvals cleanly and order them by the standard department list
    const approvals = approvalRecords
      .map((approval) => ({
        _id: approval._id,
        department: approval.department,
        status: approval.status,
        remarks: approval.remarks ?? "",
        studentResponse: approval.studentResponse ?? "",
        reviewedAt: approval.reviewedAt ?? null,
      }))
      .sort(
        (a, b) =>
          DEPARTMENTS.indexOf(a.department) - DEPARTMENTS.indexOf(b.department)
      );

    return res.status(200).json({
      success: true,
      message: "Application retrieved successfully",
      data: {
        application: {
          _id: application._id,
          status: application.status,
          submittedAt: application.submittedAt,
          createdAt: application.createdAt,
          updatedAt: application.updatedAt,
        },
        approvals,
      },
    });
  } catch (error) {
    console.error("Get My Application Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Server error occurred while retrieving clearance application",
    });
  }
};

/**
 * @desc    Submit a student response to a department information request
 * @route   PATCH /api/applications/approvals/:approvalId/respond
 * @access  Private (Student only)
 */
export const respondToApproval = async (req, res) => {
  // Identify the logged-in student strictly from req.user (never from req.body)
  if (!req.user || !req.user._id) {
    return res.status(401).json({
      success: false,
      message: "Not authorized, user no longer exists",
    });
  }

  if (req.user.role !== "student") {
    return res.status(403).json({
      success: false,
      message: `Access denied. Role '${req.user.role}' is not authorized to access this resource`,
    });
  }

  // Step 1: Validate that response is a non-empty string and trim whitespace
  const { response } = req.body || {};
  const trimmedResponse = typeof response === "string" ? response.trim() : "";

  if (typeof response !== "string" || !trimmedResponse) {
    return res.status(400).json({
      success: false,
      message: "Response is required and cannot be empty",
    });
  }

  // Validate approvalId format before querying MongoDB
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

  try {
    // Step 2: Find the approval and its associated clearance application
    const approval = await DepartmentApproval.findById(approvalId);

    if (!approval) {
      return res.status(404).json({
        success: false,
        message: "Department approval not found",
      });
    }

    const application = await ClearanceApplication.findById(
      approval.application
    ).select("student");

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Associated clearance application not found",
      });
    }

    // Step 3: Verify that the logged-in student owns the application
    if (application.student.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message:
          "Access denied. You are not authorized to respond to this approval",
      });
    }

    // Step 4: Only allow responses when the status is 'information_required'
    if (approval.status !== "information_required") {
      return res.status(400).json({
        success: false,
        message:
          "You can only respond to approvals with status 'information_required'",
      });
    }

    // Step 5: Save the trimmed student response and reset status to pending
    approval.studentResponse = trimmedResponse;
    approval.status = "pending";
    await approval.save();

    await updateApplicationStatus(approval.application);

    // Step 6: Return the updated approval document
    return res.status(200).json({
      success: true,
      message: "Response submitted successfully",
      data: approval,
    });
  } catch (error) {
    console.error("Respond To Approval Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Server error occurred while submitting response",
    });
  }
};
