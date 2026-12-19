import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const ROLE_NAV_LINK = {
  student: { to: "/dashboard", label: "My Clearance" },
  staff: { to: "/review", label: "Review Applications" },
  admin: { to: "/admin", label: "Admin" },
};

export default function Navbar() {
  const { user, loading, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const roleLink = user ? ROLE_NAV_LINK[user.role] : null;

  return (
    <header className="navbar">
      <nav className="navbar-inner" aria-label="Main navigation">
        <Link to="/" className="navbar-brand">
          Smart Clearance
        </Link>

        <div className="navbar-links">
          <NavLink to="/" end className="navbar-link">
            Home
          </NavLink>

          {!loading && !user && (
            <>
              <NavLink to="/login" className="navbar-link">
                Login
              </NavLink>
              <NavLink to="/register" className="navbar-link">
                Register
              </NavLink>
            </>
          )}

          {!loading && user && (
            <>
              {roleLink && (
                <NavLink to={roleLink.to} className="navbar-link">
                  {roleLink.label}
                </NavLink>
              )}

              <div className="navbar-user">
                <span className="navbar-user-name">
                  {user.name || "User"}
                </span>
                {user.role && (
                  <span className="navbar-role">{user.role}</span>
                )}
              </div>

              <button
                type="button"
                onClick={handleLogout}
                className="navbar-logout"
              >
                Logout
              </button>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
