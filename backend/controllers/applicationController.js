import mongoose from "mongoose";
import DEPARTMENTS from "../config/departments.js";
import ClearanceApplication from "../models/ClearanceApplication.js";
import DepartmentApproval from "../models/DepartmentApproval.js";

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
