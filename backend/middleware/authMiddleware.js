import jwt from "jsonwebtoken";
import User from "../models/User.js";

/**
 * Authentication Middleware: protect
 * Verifies JWT token from Authorization header (Bearer <token>)
 * Attaches the authenticated user to req.user
 */
export const protect = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  // 1. Check for Authorization header starting with "Bearer "
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
      message: "Not authorized, no token provided",
    });
  }

  // 2. Extract token from header ("Bearer <token>")
  const token = authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Not authorized, token format is invalid",
    });
  }

  if (!process.env.JWT_SECRET) {
    return res.status(500).json({
      success: false,
      message: "Server configuration error: JWT_SECRET is not defined",
    });
  }

  try {
    // 3. Verify token with secret
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // 4. Find user by ID and attach to req.user (excluding password)
    const user = await User.findById(decoded.id).select("-password");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Not authorized, user no longer exists",
      });
    }

    req.user = user;
    return next();
  } catch (error) {
    console.error("Token verification error:", error.message);
    return res.status(401).json({
      success: false,
      message: "Not authorized, token invalid or expired",
    });
  }
};

/**
 * Role-Based Access Control Middleware: allowRoles
 * Restricts access to specified roles (e.g. allowRoles("staff", "admin"))
 */
export const allowRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Role '${req.user?.role || "unknown"}' is not authorized to access this resource`,
      });
    }
    return next();
  };
};
