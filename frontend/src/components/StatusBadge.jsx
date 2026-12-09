const STATUS_CONFIG = {
  pending: {
    label: "Pending",
    className: "status-badge--pending",
  },
  approved: {
    label: "Approved",
    className: "status-badge--approved",
  },
  rejected: {
    label: "Rejected",
    className: "status-badge--rejected",
  },
  information_required: {
    label: "Information Required",
    className: "status-badge--information-required",
  },
  in_progress: {
    label: "In Progress",
    className: "status-badge--in-progress",
  },
  cleared: {
    label: "Cleared",
    className: "status-badge--cleared",
  },
};

export default function StatusBadge({ status }) {
  const normalizedStatus = typeof status === "string" ? status.trim() : "";
  const config = STATUS_CONFIG[normalizedStatus];

  const label = config ? config.label : normalizedStatus || "Unknown";
  const modifierClass = config ? config.className : "status-badge--unknown";

  return <span className={`status-badge ${modifierClass}`}>{label}</span>;
}
