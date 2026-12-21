import { Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import Navbar from "./components/Navbar.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import { useAuth } from "./context/AuthContext.jsx";
import HomePage from "./pages/HomePage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";
import StudentDashboardPage from "./pages/StudentDashboardPage.jsx";


const pageStyles = {
  container: {
    maxWidth: "600px",
    margin: "48px auto",
    padding: "24px",
    fontFamily: "system-ui, -apple-system, sans-serif",
    border: "1px solid #e5e7eb",
    borderRadius: "8px",
    backgroundColor: "#ffffff",
  },
  heading: {
    margin: "0 0 12px 0",
    fontSize: "24px",
    color: "#111827",
  },
  info: {
    margin: "0 0 20px 0",
    fontSize: "15px",
    color: "#374151",
  },
  button: {
    padding: "8px 16px",
    fontSize: "14px",
    fontWeight: "600",
    color: "#ffffff",
    backgroundColor: "#dc2626",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
  },
};

function PlaceholderPage({ heading }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <div style={pageStyles.container}>
      <h1 style={pageStyles.heading}>{heading}</h1>
      <p style={pageStyles.info}>
        Signed in as <strong>{user?.name || "Unknown"}</strong> (role:{" "}
        <strong>{user?.role || "unknown"}</strong>)
      </p>
      <button type="button" onClick={handleLogout} style={pageStyles.button}>
        Logout
      </button>
    </div>
  );
}

function StaffReviewPlaceholder() {
  return <PlaceholderPage heading="Staff Review" />;
}

function AdminPlaceholder() {
  return <PlaceholderPage heading="Admin" />;
}

function App() {
  const location = useLocation();
  const hideNavbar =
    location.pathname === "/login" || location.pathname === "/register";

  return (
    <>
      {!hideNavbar && <Navbar />}
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute roles={["student"]}>
              <StudentDashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/review"
          element={
            <ProtectedRoute roles={["staff"]}>
              <StaffReviewPlaceholder />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <ProtectedRoute roles={["admin"]}>
              <AdminPlaceholder />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </>
  );
}

export default App;
