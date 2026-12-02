import { useLocation } from "react-router-dom";
import { MAX_COMPARE } from "../../context/compareContext";
import useCompare from "../../hooks/useCompare";
import Button from "../ui/Button";
import Icon from "../ui/Icon";

// Floating bar at the bottom while universities are picked for comparison
export default function CompareBar() {
  const { list, count, removeFromCompare, clearCompare } = useCompare();
  const { pathname } = useLocation();

  if (count === 0 || pathname === "/compare") return null;

  const ids = list.map((item) => item.id).join(",");

  return (
    <aside className="compare-bar" aria-label="Universities to compare">
      <div className="compare-bar-info">
        <strong>
          Compare {count} of {MAX_COMPARE}
        </strong>
        <ul className="compare-bar-list">
          {list.map((item) => (
            <li key={item.id} className="compare-chip">
              <span>{item.name}</span>
              <button
                type="button"
                aria-label={`Remove ${item.name} from comparison`}
                onClick={() => removeFromCompare(item.id)}
              >
                <Icon name="close" />
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div className="compare-bar-actions">
        <Button variant="text" onClick={clearCompare}>
          Clear
        </Button>
        <Button
          variant="primary"
          icon="compare_arrows"
          to={`/compare?ids=${ids}`}
        >
          Compare
        </Button>
      </div>
    </aside>
  );
}
