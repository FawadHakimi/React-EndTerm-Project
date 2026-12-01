import { STATUS_INFO } from "../../utils/format";
import Icon from "./Icon";

// Meaning never relies on color alone: every status has an icon and a label.
export default function StatusBadge({ status }) {
  const info = STATUS_INFO[status] ?? { label: status, icon: "edit_note" };

  return (
    <span className="badge" data-status={status}>
      <Icon name={info.icon} />
      {info.label}
    </span>
  );
}
