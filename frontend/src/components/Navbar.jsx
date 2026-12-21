import { useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import "../styles/components/navbar.css";

const ROLE_NAV_LINK = {
  student: { to: "/dashboard", label: "My Clearance" },
  staff: { to: "/review", label: "Review Applications" },
  admin: { to: "/admin", label: "Admin" },
};

export default function Navbar() {
  const { user, loading, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    setMenuOpen(false);
    logout();
    navigate("/login");
  };

  const handleSectionLink = (e, sectionId) => {
    e.preventDefault();
    setMenuOpen(false);

    if (location.pathname !== "/") {
      navigate(`/#${sectionId}`);
      setTimeout(() => {
        document
          .getElementById(sectionId)
          ?.scrollIntoView({ behavior: "smooth" });
      }, 80);
      return;
    }

    document
      .getElementById(sectionId)
      ?.scrollIntoView({ behavior: "smooth" });
  };

  const handleHomeClick = () => {
    setMenuOpen(false);
    if (location.pathname === "/") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const roleLink = user ? ROLE_NAV_LINK[user.role] : null;

  return (
    <header className="nav-header">
      <nav className="nav-container" aria-label="Main navigation">
        <Link
          to="/"
          className="nav-brand"
          onClick={handleHomeClick}
        >
          <span className="nav-logo-badge" aria-hidden="true">
            <svg
              className="nav-logo-icon"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                d="M12 2.5L4.5 5.8v5.7c0 4.9 3.2 9.4 7.5 10.5 4.3-1.1 7.5-5.6 7.5-10.5V5.8L12 2.5z"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M9.2 12.3l2 2 3.8-4"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <span className="nav-brand-text">
            <span className="nav-brand-title">KUST Clearance</span>
            <span className="nav-brand-sub">Institute of Computing</span>
          </span>
        </Link>

        <button
          type="button"
          className="nav-toggle"
          aria-expanded={menuOpen}
          aria-label="Toggle navigation menu"
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          <svg
            className="nav-toggle-icon"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            {menuOpen ? (
              <path
                d="M6 6l12 12M18 6L6 18"
                strokeWidth="2"
                strokeLinecap="round"
              />
            ) : (
              <path
                d="M4 7h16M4 12h16M4 17h16"
                strokeWidth="2"
                strokeLinecap="round"
              />
            )}
          </svg>
        </button>

        <div className={`nav-menu${menuOpen ? " nav-menu--open" : ""}`}>
          <div className="nav-links">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `nav-link${isActive ? " nav-link--active" : ""}`
              }
              onClick={handleHomeClick}
            >
              Home
            </NavLink>

            <a
              href="/#how-it-works"
              className="nav-link"
              onClick={(e) => handleSectionLink(e, "how-it-works")}
            >
              How It Works
            </a>

            <a
              href="/#departments"
              className="nav-link"
              onClick={(e) => handleSectionLink(e, "departments")}
            >
              Departments
            </a>

            <a
              href="/#faq"
              className="nav-link"
              onClick={(e) => handleSectionLink(e, "faq")}
            >
              FAQ
            </a>

            <span
              className="nav-link nav-link--disabled"
              aria-disabled="true"
              title="Certificate verification is coming soon"
            >
              Verify Certificate
              <span className="nav-soon-badge">Soon</span>
            </span>
          </div>

          <div className="nav-actions">
            {!loading && !user && (
              <>
                <Link
                  to="/login"
                  className="nav-btn nav-btn--secondary"
                  onClick={() => setMenuOpen(false)}
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="nav-btn nav-btn--primary"
                  onClick={() => setMenuOpen(false)}
                >
                  Get Started
                </Link>
              </>
            )}

            {!loading && user && (
              <>
                {roleLink && (
                  <NavLink
                    to={roleLink.to}
                    className={({ isActive }) =>
                      `nav-btn nav-btn--secondary${
                        isActive ? " nav-btn--active" : ""
                      }`
                    }
                    onClick={() => setMenuOpen(false)}
                  >
                    {roleLink.label}
                  </NavLink>
                )}

                <div className="nav-user">
                  <span className="nav-user-name">
                    {user.name || "User"}
                  </span>
                  {user.role && (
                    <span className="nav-role">{user.role}</span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="nav-btn nav-btn--logout"
                >
                  Logout
                </button>
              </>
            )}
          </div>
        </div>
      </nav>
    </header>
  );
}
