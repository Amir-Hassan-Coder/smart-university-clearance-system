import mongoose from "mongoose";
import bcrypt from "bcryptjs";

// Allowed departments for staff members
export const ALLOWED_DEPARTMENTS = [
  "Library",
  "Accounts",
  "Hostel",
  "Department",
  "Sports",
];

// Allowed roles in the clearance system
export const ALLOWED_ROLES = ["student", "staff", "admin"];

// User Mongoose Schema
const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      trim: true,
      lowercase: true, // Always store emails in lowercase
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        "Please provide a valid email address",
      ],
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [6, "Password must be at least 6 characters long"],
      select: false, // Never return password hash in queries unless explicitly selected
    },
    role: {
      type: String,
      enum: {
        values: ALLOWED_ROLES,
        message: "Role must be student, staff, or admin",
      },
      default: "student",
    },
    // Required only if role is 'student'
    registrationNo: {
      type: String,
      trim: true,
      required: [
        function () {
          return this.role === "student";
        },
        "Registration number is required for students",
      ],
    },
    // Required only if role is 'staff'
    department: {
      type: String,
      trim: true,
      enum: {
        values: ALLOWED_DEPARTMENTS,
        message:
          "Department must be one of: Library, Accounts, Hostel, Department, Sports",
      },
      required: [
        function () {
          return this.role === "staff";
        },
        "Department is required for staff members",
      ],
    },
  },
  {
    timestamps: true, // Automatically manages createdAt and updatedAt
  }
);

/**
 * Pre-save middleware hook:
 * Automatically hashes the user password before saving to the database.
 * If the password has not been changed/modified, it skips hashing.
 */
userSchema.pre("save", async function () {
  // If the password was not modified, skip re-hashing
  if (!this.isModified("password")) {
    return;
  }

  // Generate a salt with 10 rounds
  const salt = await bcrypt.genSalt(10);

  // Hash password using bcryptjs and replace plain-text password
  this.password = await bcrypt.hash(this.password, salt);
});

/**
 * Helper method to compare entered plain password with hashed password in database
 */
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Create and export the User model using ES Modules
const User = mongoose.model("User", userSchema);

export default User;
