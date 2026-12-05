import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const ROLE_HOME = {
  student: "/dashboard",
  staff: "/review",
  admin: "/admin",
};

export default function ProtectedRoute({ children, roles }) {
  const { user, token, loading } = useAuth();

  if (loading) {
    return <div>Loading...</div>;
  }

  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  if (Array.isArray(roles) && roles.length > 0 && !roles.includes(user.role)) {
    const homeRoute = ROLE_HOME[user.role] || "/login";
    return <Navigate to={homeRoute} replace />;
  }

  return children;
}
