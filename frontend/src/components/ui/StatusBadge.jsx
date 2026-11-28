import Icon from "./Icon";

const STATUSES = {
  submitted: { label: "Submitted", icon: "send" },
  under_review: { label: "Under review", icon: "hourglass_top" },
  accepted: { label: "Accepted", icon: "check_circle" },
  rejected: { label: "Rejected", icon: "cancel" },
};

// Meaning never relies on color alone: every status has an icon and a label.
export default function StatusBadge({ status }) {
  const info = STATUSES[status] ?? { label: status, icon: "edit_note" };

  return (
    <span className="badge" data-status={status}>
      <Icon name={info.icon} />
      {info.label}
    </span>
  );
}