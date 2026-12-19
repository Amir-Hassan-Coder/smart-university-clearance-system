import { useState } from "react";
import api from "../services/api.js";

const MAX_RESPONSE_LENGTH = 500;

export default function RespondForm({ approval, onSuccess }) {
  const [responseText, setResponseText] = useState("");
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!approval || !approval._id) {
    return (
      <div className="respond-form-card">
        <p className="respond-form-unavailable">
          Cannot submit a response right now.
        </p>
      </div>
    );
  }

  const departmentName = approval.department || "Department";
  const remarksText =
    typeof approval.remarks === "string" && approval.remarks.trim()
      ? approval.remarks
      : "Please provide the requested information.";

  const textareaId = `respond-textarea-${approval._id}`;

  const handleTextChange = (e) => {
    const nextValue = e.target.value.slice(0, MAX_RESPONSE_LENGTH);
    setResponseText(nextValue);
    if (error) {
      setError("");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMessage("");

    const trimmedResponse = responseText.trim();
    if (!trimmedResponse) {
      setError("Please enter your response before submitting.");
      return;
    }

    setSubmitting(true);

    try {
      const res = await api.patch(
        `/api/applications/approvals/${approval._id}/respond`,
        { response: trimmedResponse }
      );

      setSuccessMessage(
        res?.data?.message || "Response submitted successfully."
      );

      if (typeof onSuccess === "function") {
        onSuccess();
      }
    } catch (err) {
      if (!err?.response) {
        setError("Could not reach the server. Please try again.");
      } else {
        setError(
          err.response?.data?.message ||
            "Failed to submit response. Please try again."
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="respond-form-card">
      <h4 className="respond-form-heading">
        Information requested by {departmentName}
      </h4>

      <div className="respond-form-request">
        <p className="respond-form-request-text">{remarksText}</p>
      </div>

      {error && (
        <div role="alert" className="alert alert-error respond-form-alert">
          {error}
        </div>
      )}

      {successMessage && (
        <div role="status" className="alert alert-success respond-form-alert">
          {successMessage}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <div className="respond-form-group">
          <div className="respond-form-label-row">
            <label htmlFor={textareaId} className="form-label">
              Your response
            </label>
            <span className="respond-form-counter">
              {responseText.length} / {MAX_RESPONSE_LENGTH}
            </span>
          </div>

          <textarea
            id={textareaId}
            className="form-textarea"
            value={responseText}
            onChange={handleTextChange}
            maxLength={MAX_RESPONSE_LENGTH}
            disabled={submitting}
            placeholder="Write your response here..."
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="btn btn-primary respond-form-submit"
        >
          {submitting ? "Submitting..." : "Submit Response"}
        </button>
      </form>
    </div>
  );
}
