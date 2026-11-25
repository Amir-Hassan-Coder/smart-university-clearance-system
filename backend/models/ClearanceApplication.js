import mongoose from "mongoose";

const clearanceApplicationSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "in_progress", "cleared"],
      default: "pending",
    },
    submittedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

const ClearanceApplication = mongoose.model(
  "ClearanceApplication",
  clearanceApplicationSchema
);

export default ClearanceApplication;