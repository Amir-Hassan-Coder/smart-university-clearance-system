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
