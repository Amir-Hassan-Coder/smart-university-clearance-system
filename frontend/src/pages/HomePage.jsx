import { Link } from "react-router-dom";

export default function HomePage() {
  return (
    <main className="page-center">
      <section className="card card-wide">
        <h1 className="card-title">
          Smart University Clearance Automation System
        </h1>
        <p className="card-subtitle">
          Apply for your university clearance online.
          <br />
          Track every department&apos;s approval in one place.
        </p>

        <div className="btn-group">
          <Link to="/login" className="btn btn-primary">
            Login
          </Link>
          <Link to="/register" className="btn btn-secondary">
            Register
          </Link>
        </div>
      </section>
    </main>
  );
}
