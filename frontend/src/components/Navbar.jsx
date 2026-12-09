import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const ROLE_LINKS = {
  student: { to: "/dashboard", label: "My Clearance" },
  staff: { to: "/review", label: "Review Applications" },
  admin: { to: "/admin", label: "Admin" },
};

const getNavLinkClass = ({ isActive }) =>
  isActive ? "navbar-link active" : "navbar-link";

export default function Navbar() {
  const { user, loading, logout } = useAuth();
  const navigate = useNavigate();

  const roleLink = user?.role ? ROLE_LINKS[user.role] : null;

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header className="navbar">
      <nav className="navbar-inner" aria-label="Main navigation">
        <Link to="/" className="navbar-brand">
          Smart Clearance
        </Link>

        <div className="navbar-links">
          <NavLink to="/" end className={getNavLinkClass}>
            Home
          </NavLink>

          {!loading && !user && (
            <>
              <NavLink to="/login" className={getNavLinkClass}>
                Login
              </NavLink>
              <NavLink to="/register" className={getNavLinkClass}>
                Register
              </NavLink>
            </>
          )}

          {!loading && user && (
            <>
              {roleLink && (
                <NavLink to={roleLink.to} className={getNavLinkClass}>
                  {roleLink.label}
                </NavLink>
              )}

              <span className="navbar-user">
                <span className="navbar-user-name">
                  {user.name || user.email || "User"}
                </span>
                {user.role && (
                  <span className="navbar-role-badge">{user.role}</span>
                )}
              </span>

              <button
                type="button"
                onClick={handleLogout}
                className="navbar-logout-btn"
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
