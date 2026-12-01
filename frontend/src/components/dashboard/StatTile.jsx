import Card from "../ui/Card";
import Icon from "../ui/Icon";

// One headline number with a label and an optional note below it.
export default function StatTile({ icon, label, value, note }) {
  return (
    <Card className="stat-tile">
      <p className="stat-label">
        <Icon name={icon} />
        {label}
      </p>
      <p className="stat-value">{value}</p>
      {note && <p className="stat-note">{note}</p>}
    </Card>
  );
}
