import { useRef } from "react";
import { Link, useSearchParams } from "react-router-dom";
import BreakdownList from "../components/dashboard/BreakdownList";
import StatTile from "../components/dashboard/StatTile";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import EmptyState from "../components/ui/EmptyState";
import ErrorMessage from "../components/ui/ErrorMessage";
import Loader from "../components/ui/Loader";
import StatusBadge from "../components/ui/StatusBadge";
import useActivity from "../hooks/useActivity";
import useAuth from "../hooks/useAuth";
import useFetch from "../hooks/useFetch";
import { getSubmissions } from "../services/submissionService";
import { toQueryString } from "../services/universityService";
import { STATUS_INFO } from "../utils/format";

const dateFormat = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short" });

// The list of submissions for the selected status and/or city (filtered by the API)
function FilteredSubmissions({ status, city, onClear }) {
  const params = { status, city };
  const { data, loading, error, reload } = useFetch(
    `dashboard-submissions?${toQueryString(params)}`,
    (signal) => getSubmissions(params, { signal }),
    { keepPreviousData: true }
  );

  // e.g. "Submissions: Accepted, Almaty (3)"
  const parts = [status && STATUS_INFO[status]?.label, city].filter(Boolean);
  const results = data?.results ?? [];

  return (
    <Card as="section" className="filtered" aria-labelledby="filtered-title" aria-busy={loading}>
      <div className="filtered-head">
        <h2 id="filtered-title">
          Submissions: {parts.join(", ")}
          {data && ` (${data.count})`}
        </h2>
        <Button variant="text" icon="close" onClick={onClear}>
          Clear filter
        </Button>
      </div>

      {error ? (
        <ErrorMessage error={error} title="Could not load these submissions" onRetry={reload} />
      ) : !data ? (
        <Loader text="Loading submissions..." />
      ) : results.length === 0 ? (
        <p className="muted">No submissions match this filter.</p>
      ) : (
        <ul className="sub-list">
          {results.map((submission) => (
            <li key={submission.id} className="sub-row">
              <div className="sub-info">
                <Link to={`/universities/${submission.university}`}>{submission.university_name}</Link>
                <span className="muted">
                  {submission.university_city}
                  {submission.program_name && ` · ${submission.program_name}`} ·{" "}
                  {submission.application_name} · {dateFormat.format(new Date(submission.submitted_at))}
                </span>
              </div>
              <StatusBadge status={submission.status} />
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const { stats, loading, hasLoaded, error, reload } = useActivity();
  const [params, setParams] = useSearchParams();
  const filteredRef = useRef(null);

  // The selected breakdown rows live in the URL: /dashboard?status=accepted&city=Almaty
  const status = STATUS_INFO[params.get("status")] ? params.get("status") : "";
  const city = params.get("city") ?? "";

  function setFilter(key, value) {
    setParams((previous) => {
      const next = new URLSearchParams(previous);
      if (value) next.set(key, value);
      else next.delete(key);
      return next;
    });
    if (value) {
      // Bring the list into view (it appears below the breakdowns)
      requestAnimationFrame(() => filteredRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
    }
  }

  if (error && !hasLoaded) {
    return <ErrorMessage error={error} title="Could not load your dashboard" onRetry={reload} />;
  }
  if (!hasLoaded) return <Loader text="Loading your dashboard..." />;

  const rate = stats.acceptanceRate === null ? "–" : `${Math.round(stats.acceptanceRate * 100)}%`;
  const name = user?.first_name || "there";

  return (
    <section className="dash" aria-busy={loading}>
      <header className="dash-head">
        <div>
          <h1>Dashboard</h1>
          <p className="muted">Hi {name}, here is how your application is doing.</p>
        </div>
        <Button variant="primary" icon="description" to="/applications">
          My application
        </Button>
      </header>

      <div className="stat-grid">
        <StatTile
          icon="send"
          label="Universities applied to"
          value={stats.totalSubmissions}
          note={
            stats.totalApplications === 0 ? (
              <Link to="/applications">Create your application</Link>
            ) : (
              "With your one application"
            )
          }
        />
        <StatTile
          icon="hourglass_top"
          label="Waiting for a decision"
          value={stats.pending}
          note="Sent or under review"
        />
        <StatTile
          icon="check_circle"
          label="Acceptance rate"
          value={rate}
          note={
            stats.decided === 0
              ? "No decisions yet"
              : `${stats.accepted} accepted of ${stats.decided} decided`
          }
        />
        <StatTile
          icon="favorite"
          label="Favorite universities"
          value={stats.favoritesCount}
          note={<Link to="/favorites">See favorites</Link>}
        />
      </div>

      {stats.totalSubmissions === 0 ? (
        <EmptyState
          icon="insights"
          title="Nothing to show yet"
          action={
            <Button variant="primary" icon="send" to="/applications">
              Send an application
            </Button>
          }
        >
          Send an application to some universities and their statuses will appear here.
        </EmptyState>
      ) : (
        <>
          <div className="breakdown-grid">
            <BreakdownList
              id="by-status"
              title="Submissions by status"
              items={stats.byStatus.map((item) => ({
                key: item.status,
                label: STATUS_INFO[item.status].label,
                icon: STATUS_INFO[item.status].icon,
                tone: item.status,
                count: item.count,
              }))}
              selectedKey={status}
              onSelect={(value) => setFilter("status", value)}
            />
            <BreakdownList
              id="by-city"
              title="Submissions by city"
              items={stats.byCity.map((item) => ({ key: item.city, label: item.city, count: item.count }))}
              selectedKey={city}
              onSelect={(value) => setFilter("city", value)}
              footnote={
                stats.otherCitiesCount > 0 &&
                `+ ${stats.otherCitiesCount} more ${stats.otherCitiesCount === 1 ? "city" : "cities"}`
              }
            />
          </div>

          <div ref={filteredRef} className="filtered-anchor">
            {(status || city) && (
              <FilteredSubmissions status={status} city={city} onClear={() => setParams({})} />
            )}
          </div>
        </>
      )}
    </section>
  );
}
