import { useCallback, useEffect, useState } from "react";
import RespondForm from "../components/RespondForm.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import api from "../services/api.js";
import "../dashboard.css";

const DEPARTMENTS = ["Library", "Accounts", "Hostel", "Department", "Sports"];

function formatSubmittedDate(value) {
  if (!value) {
    return "Not available";
  }

  const parsedDate = new Date(value);
  if (Number.isNaN(parsedDate.getTime())) {
    return "Not available";
  }

  return parsedDate.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function getErrorMessage(err, fallbackMessage) {
  if (err?.response?.data?.message) {
    return err.response.data.message;
  }
  if (!err?.response) {
    return "Could not reach the server. Please check your connection and try again.";
  }
  return fallbackMessage;
}

async function requestMyApplication() {
  try {
    const response = await api.get("/api/applications/my");
    const payload = response?.data?.data;

    if (!payload || !payload.application) {
      return {
        viewState: "error",
        application: null,
        approvals: [],
        errorMessage: "Received an unexpected response from the server.",
      };
    }

    return {
      viewState: "loaded",
      application: payload.application,
      approvals: Array.isArray(payload.approvals) ? payload.approvals : [],
      errorMessage: "",
    };
  } catch (err) {
    const status = err?.response?.status;
    if (status === 401) {
      return { viewState: "unauthorized" };
    }
    if (status === 404) {
      return {
        viewState: "noApplication",
        application: null,
        approvals: [],
        errorMessage: "",
      };
    }

    return {
      viewState: "error",
      application: null,
      approvals: [],
      errorMessage: getErrorMessage(
        err,
        "Failed to load your clearance application."
      ),
    };
  }
}

export default function StudentDashboardPage() {
  const { user } = useAuth();

  const [viewState, setViewState] = useState("loading");
  const [application, setApplication] = useState(null);
  const [approvals, setApprovals] = useState([]);
  const [errorMessage, setErrorMessage] = useState("");
  const [applyError, setApplyError] = useState("");
  const [applying, setApplying] = useState(false);

  const applyFetchResult = useCallback((result) => {
    if (!result || result.viewState === "unauthorized") {
      return;
    }
    setApplication(result.application);
    setApprovals(result.approvals);
    setErrorMessage(result.errorMessage);
    setApplyError("");
    setViewState(result.viewState);
  }, []);

  const fetchApplication = useCallback(async () => {
    const result = await requestMyApplication();
    applyFetchResult(result);
  }, [applyFetchResult]);

  useEffect(() => {
    let cancelled = false;

    requestMyApplication().then((result) => {
      if (!cancelled) {
        applyFetchResult(result);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [applyFetchResult]);

  const handleRetry = () => {
    setErrorMessage("");
    setViewState("loading");
    fetchApplication();
  };

  const handleRefresh = () => {
    setErrorMessage("");
    setViewState("loading");
    fetchApplication();
  };

  const handleApply = async () => {
    setApplying(true);
    setApplyError("");

    try {
      await api.post("/api/applications");
      setViewState("loading");
      await fetchApplication();
    } catch (err) {
      if (err?.response?.status === 401) {
        return;
      }
      setApplyError(
        getErrorMessage(err, "Could not submit your clearance application.")
      );
    } finally {
      setApplying(false);
    }
  };

  if (viewState === "loading") {
    return (
      <main className="dashboard-page">
        <div className="dashboard-state-card">
          <p className="dashboard-state-text">Loading...</p>
        </div>
      </main>
    );
  }

  if (viewState === "error") {
    return (
      <main className="dashboard-page">
        <div className="dashboard-state-card">
          <h1 className="dashboard-state-title">Something went wrong</h1>
          <div role="alert" className="dashboard-alert dashboard-alert--error">
            {errorMessage || "Failed to load your clearance application."}
          </div>
          <button
            type="button"
            className="dashboard-btn dashboard-btn--primary"
            onClick={handleRetry}
          >
            Retry
          </button>
        </div>
      </main>
    );
  }

  if (viewState === "noApplication") {
    return (
      <main className="dashboard-page">
        <section className="dashboard-state-card">
          <h1 className="dashboard-state-title">Student Clearance</h1>
          <p className="dashboard-state-text">
            You have not applied for clearance yet
          </p>

          {applyError && (
            <div role="alert" className="dashboard-alert dashboard-alert--error">
              {applyError}
            </div>
          )}

          <button
            type="button"
            className="dashboard-btn dashboard-btn--primary"
            onClick={handleApply}
            disabled={applying}
          >
            {applying ? "Applying..." : "Apply for Clearance"}
          </button>
        </section>
      </main>
    );
  }

  const studentName = user?.name || "Student";
  const registrationNumber =
    user?.registrationNo || user?.registrationNumber || "N/A";
  const submittedDate = formatSubmittedDate(
    application?.submittedAt || application?.createdAt
  );

  const approvalsByDepartment = new Map();
  for (const item of approvals) {
    if (item && typeof item.department === "string") {
      approvalsByDepartment.set(item.department, item);
    }
  }

  const infoRequiredCount = DEPARTMENTS.filter(
    (departmentName) =>
      approvalsByDepartment.get(departmentName)?.status ===
      "information_required"
  ).length;

  return (
    <main className="dashboard-page">
      <div className="dashboard-container">
        {application?.status === "cleared" && (
          <div
            className="dashboard-banner dashboard-banner--cleared"
            role="status"
          >
            Your clearance is complete
          </div>
        )}

        {infoRequiredCount > 0 && (
          <div
            className="dashboard-banner dashboard-banner--warning"
            role="alert"
          >
            {infoRequiredCount} department(s) need more information from you.
          </div>
        )}

        <section className="dashboard-header-card">
          <div>
            <h1 className="dashboard-title">Student Clearance Dashboard</h1>
            <div className="dashboard-student-meta">
              <span className="dashboard-meta-item">
                Name: <strong>{studentName}</strong>
              </span>
              <span className="dashboard-meta-item">
                Registration No: <strong>{registrationNumber}</strong>
              </span>
            </div>
          </div>

          <div className="dashboard-header-actions">
            <div className="dashboard-status-summary">
              <StatusBadge status={application?.status} />
              <span className="dashboard-submitted-date">
                Submitted: {submittedDate}
              </span>
            </div>

            <button
              type="button"
              className="dashboard-btn dashboard-btn--secondary"
              onClick={handleRefresh}
            >
              Refresh
            </button>
          </div>
        </section>

        <section aria-labelledby="department-approvals-heading">
          <h2
            id="department-approvals-heading"
            className="dashboard-section-title"
          >
            Department Approvals
          </h2>

          <div className="department-grid">
            {DEPARTMENTS.map((departmentName) => {
              const approval = approvalsByDepartment.get(departmentName) || {};
              const approvalStatus =
                typeof approval.status === "string" && approval.status.trim()
                  ? approval.status.trim()
                  : "pending";
              const isInfoRequired = approvalStatus === "information_required";
              const remarks =
                typeof approval.remarks === "string"
                  ? approval.remarks.trim()
                  : "";
              const studentResponse =
                typeof approval.studentResponse === "string"
                  ? approval.studentResponse.trim()
                  : "";

              return (
                <article
                  key={approval._id || departmentName}
                  className={`department-card${
                    isInfoRequired ? " department-card--info-required" : ""
                  }`}
                >
                  <div className="department-card-header">
                    <h3 className="department-name">{departmentName}</h3>
                    <StatusBadge status={approvalStatus} />
                  </div>

                  {remarks && (
                    <div className="department-note-block">
                      <span className="department-note-label">
                        Note from department
                      </span>
                      <p className="department-note-text">{remarks}</p>
                    </div>
                  )}

                  {studentResponse && (
                    <div className="department-note-block department-note-block--response">
                      <span className="department-note-label">
                        Your response
                      </span>
                      <p className="department-note-text">{studentResponse}</p>
                      {approvalStatus === "pending" && (
                        <p className="department-response-status">
                          Sent to {departmentName}, waiting for review
                        </p>
                      )}
                    </div>
                  )}

                  {isInfoRequired && (
                    <RespondForm
                      approval={approval}
                      onSuccess={fetchApplication}
                    />
                  )}
                </article>
              );
            })}
          </div>
        </section>
      </div>
    </main>
  );
}
