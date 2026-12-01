import DEPARTMENTS from "../config/departments.js";
import ClearanceApplication from "../models/ClearanceApplication.js";
import DepartmentApproval from "../models/DepartmentApproval.js";

const APPROVAL_STATUSES = [
  "pending",
  "approved",
  "rejected",
  "information_required",
];

const MS_PER_HOUR = 1000 * 60 * 60;

/**
 * @desc    Get university-wide clearance overview statistics
 * @route   GET /api/admin/overview
 * @access  Private (Admin only)
 */
export const getAdminOverview = async (req, res) => {
  try {
    // Run application counts and approval retrieval in parallel
    const [
      totalApplications,
      pendingApplications,
      inProgressApplications,
      clearedApplications,
      approvals,
    ] = await Promise.all([
      ClearanceApplication.countDocuments(),
      ClearanceApplication.countDocuments({ status: "pending" }),
      ClearanceApplication.countDocuments({ status: "in_progress" }),
      ClearanceApplication.countDocuments({ status: "cleared" }),
      DepartmentApproval.find()
        .select("department status createdAt reviewedAt")
        .lean(),
    ]);

    const byStatus = {
      pending: pendingApplications,
      in_progress: inProgressApplications,
      cleared: clearedApplications,
    };

    // Initialize every configured department with zero counts and null avgReviewHours
    const byDepartment = {};
    const reviewTimeStats = {};

    for (const department of DEPARTMENTS) {
      byDepartment[department] = {
        pending: 0,
        approved: 0,
        rejected: 0,
        information_required: 0,
        avgReviewHours: null,
      };
      reviewTimeStats[department] = {
        totalMs: 0,
        reviewedCount: 0,
      };
    }

    // Aggregate status counts and review durations per department
    for (const approval of approvals) {
      const deptStats = byDepartment[approval.department];
      if (!deptStats) {
        continue;
      }

      if (APPROVAL_STATUSES.includes(approval.status)) {
        deptStats[approval.status] += 1;
      }

      // Only include reviewed (non-pending) approvals with valid timestamps
      if (
        approval.status !== "pending" &&
        approval.reviewedAt &&
        approval.createdAt
      ) {
        const reviewedTime = new Date(approval.reviewedAt).getTime();
        const createdTime = new Date(approval.createdAt).getTime();

        if (
          Number.isFinite(reviewedTime) &&
          Number.isFinite(createdTime) &&
          reviewedTime >= createdTime
        ) {
          reviewTimeStats[approval.department].totalMs +=
            reviewedTime - createdTime;
          reviewTimeStats[approval.department].reviewedCount += 1;
        }
      }
    }

    // Calculate average review time in hours (rounded to 2 decimal places)
    for (const department of DEPARTMENTS) {
      const { totalMs, reviewedCount } = reviewTimeStats[department];

      if (reviewedCount > 0) {
        const avgHours = totalMs / reviewedCount / MS_PER_HOUR;
        byDepartment[department].avgReviewHours = Number(avgHours.toFixed(2));
      }
    }

    return res.status(200).json({
      success: true,
      data: {
        totalApplications,
        byStatus,
        byDepartment,
      },
    });
  } catch (error) {
    console.error("Get Admin Overview Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Server error occurred while fetching admin overview",
    });
  }
};
