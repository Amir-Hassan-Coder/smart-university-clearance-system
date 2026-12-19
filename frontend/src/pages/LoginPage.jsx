import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const ROLE_HOME = {
  student: "/dashboard",
  staff: "/review",
  admin: "/admin",
};

export default function LoginPage() {
  const { user, token, loading, login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (loading) {
    return <div className="page-center auth-page">Loading...</div>;
  }

  if (token && user) {
    const homeRoute = ROLE_HOME[user.role] || "/dashboard";
    return <Navigate to={homeRoute} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const loggedInUser = await login(email, password);
      const targetRoute = ROLE_HOME[loggedInUser?.role] || "/dashboard";
      navigate(targetRoute, { replace: true });
    } catch (err) {
      setError(
        err?.message || "Could not reach the server. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-center auth-page">
      <div className="card auth-card">
        <h1 className="card-title">University Clearance</h1>
        <p className="card-subtitle auth-subtitle">Sign in to your account</p>

        {error && (
          <div role="alert" className="alert alert-error">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="email" className="form-label">
              Email
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              required
              autoComplete="email"
              className="form-input"
            />
          </div>

          <div className="form-group">
            <label htmlFor="password" className="form-label">
              Password
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
              autoComplete="current-password"
              className="form-input"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn btn-primary btn-block"
          >
            {submitting ? "Logging in..." : "Login"}
          </button>
        </form>
      </div>
    </div>
  );
}
