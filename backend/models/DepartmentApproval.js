import mongoose from "mongoose";
import DEPARTMENTS from "../config/departments.js";

const departmentApprovalSchema = new mongoose.Schema(
  {
    application: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ClearanceApplication",
      required: true,
    },
    department: {
      type: String,
      enum: DEPARTMENTS,
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected", "information_required"],
      default: "pending",
    },
    remarks: {
      type: String,
      default: "",
    },
    studentResponse: {
      type: String,
      default: "",
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    reviewedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

const DepartmentApproval = mongoose.model(
  "DepartmentApproval",
  departmentApprovalSchema
);

export default DepartmentApproval;