import { Link } from "react-router-dom";
import Button from "../components/ui/Button";
import EmptyState from "../components/ui/EmptyState";
import ErrorMessage from "../components/ui/ErrorMessage";
import Icon from "../components/ui/Icon";
import Loader from "../components/ui/Loader";
import { MAX_COMPARE } from "../context/compareContext";
import useCompare from "../hooks/useCompare";
import useComparison from "../hooks/useComparison";
import { formatMoney, formatNumber, labelFor, UNIVERSITY_TYPE_LABELS } from "../utils/format";

function Value({ kind, value }) {
  if (value === null || value === undefined) return <span className="muted">—</span>;
  switch (kind) {
    case "money":
      return formatMoney(value);
    case "number":
      return formatNumber(value);
    case "rank":
      return `#${value}`;
    case "type":
      return labelFor(UNIVERSITY_TYPE_LABELS, value);
    case "list":
      return value.join(", ");
    case "bool":
      return (
        <span className={value ? "yes" : "no"}>
          <Icon name={value ? "check_circle" : "remove"} />
          {value ? "Yes" : "No"}
        </span>
      );
    default:
      return String(value);
  }
}

export default function Compare() {
  const comparison = useComparison();
  const { count } = useCompare();

  if (comparison.isEmpty) {
    return (
      <section>
        <h1>Compare universities</h1>
        <EmptyState
          icon="compare_arrows"
          title="Nothing to compare yet"
          action={<Button variant="primary" to="/universities">Browse universities</Button>}
        >
          Press the compare button on up to {MAX_COMPARE} universities, then come back here.
        </EmptyState>
      </section>
    );
  }

  if (comparison.error) {
    return (
      <section>
        <h1>Compare universities</h1>
        <ErrorMessage error={comparison.error} title="Could not load the universities" onRetry={comparison.reload} />
      </section>
    );
  }

  if (!comparison.loaded) {
    return <Loader text="Loading universities..." />;
  }

  // Every id in the link was wrong
  if (!comparison.universities.length) {
    return (
      <section>
        <h1>Compare universities</h1>
        <EmptyState
          icon="search_off"
          title="These universities were not found"
          action={<Button variant="primary" to="/universities">Browse universities</Button>}
        >
          The link may be old. Pick the universities again from the list.
        </EmptyState>
      </section>
    );
  }

  const { universities, rows } = comparison;

  return (
    <section className="compare-page">
      <header className="compare-head">
        <div>
          <h1>Compare universities</h1>
          <p className="muted">
            The best value in each row is highlighted.
          </p>
        </div>
        {count < MAX_COMPARE && (
          <Button variant="outlined" icon="add" to="/universities">
            Add a university
          </Button>
        )}
      </header>

      {comparison.missing.length > 0 && (
        <div className="banner banner-info" role="status">
          <Icon name="info" />
          <span>
            {comparison.missing.length === 1 ? "One university" : "Some universities"} in the link
            could not be found and {comparison.missing.length === 1 ? "was" : "were"} skipped.
          </span>
        </div>
      )}

      {universities.length < 2 && (
        <div className="banner banner-info" role="status">
          <Icon name="info" />
          <span>
            Add at least one more university to see a comparison.{" "}
            <Link to="/universities">Browse universities</Link>
          </span>
        </div>
      )}

      <div className="compare-scroll">
        <table className="compare-table" style={{ "--cols": universities.length }}>
          <thead>
            <tr>
              <th scope="col" className="compare-corner">
                <span className="visually-hidden">Fact</span>
              </th>
              {universities.map((university) => (
                <th key={university.id} scope="col">
                  <div className="compare-uni">
                    <Link to={`/universities/${university.id}`}>{university.name}</Link>
                    <button
                      type="button"
                      className="icon-btn"
                      aria-label={`Remove ${university.name} from comparison`}
                      onClick={() => comparison.remove(university.id)}
                    >
                      <Icon name="close" />
                    </button>
                  </div>
                  <Button
                    variant="tonal"
                    icon="send"
                    className="compare-apply"
                    to={`/applications?university=${university.id}`}
                  >
                    Apply
                  </Button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.label}>
                <th scope="row">
                  {row.label}
                  {row.hint && <span className="compare-hint">{row.hint}</span>}
                </th>
                {row.values.map((value, index) => (
                  <td key={universities[index].id} className={index === row.best ? "is-best" : undefined}>
                    <Value kind={row.kind} value={value} />
                    {index === row.best && <span className="compare-best">Best</span>}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="calc-note muted">
        Estimated cost uses a dormitory when the university has one, otherwise a rented room.
      </p>
    </section>
  );
}
