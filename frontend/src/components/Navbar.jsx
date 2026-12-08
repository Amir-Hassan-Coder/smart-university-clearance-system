import { Link } from "react-router-dom";

export default function Navbar() {
  return (
    <header className="navbar">
      <nav className="navbar-inner" aria-label="Main navigation">
        <Link to="/" className="navbar-brand">
          Smart Clearance
        </Link>

        <div className="navbar-links">
          <Link to="/" className="navbar-link">
            Home
          </Link>
          <Link to="/login" className="navbar-link">
            Login
          </Link>
          <Link to="/register" className="navbar-link">
            Register
          </Link>
        </div>
      </nav>
    </header>
  );
}
