import Card from "../ui/Card";
import Icon from "../ui/Icon";

/*
  A horizontal bar list where every row is a button.
  items = [{ key, label, count, icon?, tone? }]
  - the count is always written next to the bar (color is never the only cue)
  - clicking a row selects it (aria-pressed); clicking it again clears it
  - tone picks the bar color (status colors); without it the accent color is used
*/
export default function BreakdownList({ id, title, items, selectedKey, onSelect, footnote }) {
  const max = Math.max(1, ...items.map((item) => item.count));
  const total = items.reduce((sum, item) => sum + item.count, 0);

  return (
    <Card as="section" className="breakdown" aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`} className="breakdown-title">
        {title}
      </h2>
      <p className="muted breakdown-hint">Select a row to see those submissions.</p>

      <ul className="breakdown-list">
        {items.map((item) => {
          const selected = item.key === selectedKey;
          const share = total > 0 ? Math.round((item.count / total) * 100) : 0;
          return (
            <li key={item.key}>
              <button
                type="button"
                className="breakdown-row"
                aria-pressed={selected}
                disabled={item.count === 0}
                title={`${item.label}: ${item.count} (${share}%)`}
                onClick={() => onSelect(selected ? "" : item.key)}
              >
                <span className="breakdown-label">
                  {item.icon && <Icon name={item.icon} />}
                  {item.label}
                </span>
                <span className="breakdown-track" aria-hidden="true">
                  <span
                    className="breakdown-bar"
                    data-tone={item.tone}
                    style={{ width: item.count > 0 ? `${(item.count / max) * 100}%` : 0 }}
                  />
                </span>
                <span className="breakdown-count">
                  {item.count}
                  <span className="visually-hidden">
                    {" "}
                    {item.count === 1 ? "submission" : "submissions"}, {share} percent
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      {footnote && <p className="muted breakdown-foot">{footnote}</p>}
    </Card>
  );
}
