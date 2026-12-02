import { Link } from "react-router-dom";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import ErrorMessage from "../components/ui/ErrorMessage";
import Icon from "../components/ui/Icon";
import Loader from "../components/ui/Loader";
import StatusBadge from "../components/ui/StatusBadge";
import ThemeSwitch from "../components/ui/ThemeSwitch";
import useActivity from "../hooks/useActivity";
import useAuth from "../hooks/useAuth";

const RECENT_COUNT = 5;
const longDate = new Intl.DateTimeFormat("en", { dateStyle: "long" });
const shortDate = new Intl.DateTimeFormat("en", { dateStyle: "medium" });

function ActivityList({ title, icon, count, linkTo, linkLabel, emptyText, children }) {
  return (
    <Card as="section" className="activity-card" aria-label={title}>
      <div className="activity-head">
        <h2>
          <Icon name={icon} />
          {title} <span className="muted">({count})</span>
        </h2>
        <Link to={linkTo}>{linkLabel}</Link>
      </div>
      {count === 0 ? <p className="muted">{emptyText}</p> : <ul className="activity-list">{children}</ul>}
    </Card>
  );
}

export default function Profile() {
  const { user, logout } = useAuth();
  const activity = useActivity();

  // Newest first (the API already sorts them, but keep it explicit)
  const recentSubmissions = [...activity.submissions]
    .sort((a, b) => new Date(b.submitted_at) - new Date(a.submitted_at))
    .slice(0, RECENT_COUNT);

  return (
    <section className="profile">
      <h1>Profile</h1>

      <div className="profile-layout">
        <Card as="section" className="profile-card" aria-labelledby="account-title">
          <div className="profile-avatar" aria-hidden="true">
            {(user.first_name || user.email).charAt(0).toUpperCase()}
          </div>
          <h2 id="account-title" className="visually-hidden">
            Account
          </h2>
          <dl className="info-list">
            <dt>Name</dt>
            <dd>{user.first_name || "Not set"}</dd>
            <dt>Email</dt>
            <dd>{user.email}</dd>
            <dt>Member since</dt>
            <dd>{longDate.format(new Date(user.date_joined))}</dd>
          </dl>
          <div className="profile-setting">
            <h3>Appearance</h3>
            <ThemeSwitch />
          </div>
          <Button variant="outlined" icon="logout" onClick={logout}>
            Log out
          </Button>
        </Card>

        <div className="profile-activity">
          {activity.error && !activity.hasLoaded ? (
            <ErrorMessage error={activity.error} title="Could not load your activity" onRetry={activity.reload} />
          ) : !activity.hasLoaded ? (
            <Loader text="Loading your activity..." />
          ) : (
            <>
              <ActivityList
                title="My application"
                icon="description"
                count={activity.applications.length}
                linkTo="/applications"
                linkLabel={activity.applications.length ? "Open" : "Create"}
                emptyText="You have not created your application yet."
              >
                {activity.applications.map((application) => (
                  <li key={application.id} className="activity-row">
                    <span>{application.full_name}</span>
                    <span className="muted">
                      sent to {application.submissions_count}{" "}
                      {application.submissions_count === 1 ? "university" : "universities"}
                    </span>
                  </li>
                ))}
              </ActivityList>

              <ActivityList
                title="Recent submissions"
                icon="send"
                count={activity.submissions.length}
                linkTo="/dashboard"
                linkLabel="Dashboard"
                emptyText="Nothing sent yet."
              >
                {recentSubmissions.map((submission) => (
                  <li key={submission.id} className="activity-row">
                    <span>
                      <Link to={`/universities/${submission.university}`}>{submission.university_name}</Link>
                      <span className="muted"> · {shortDate.format(new Date(submission.submitted_at))}</span>
                    </span>
                    <StatusBadge status={submission.status} />
                  </li>
                ))}
              </ActivityList>

              <ActivityList
                title="Favorite universities"
                icon="favorite"
                count={activity.favorites.length}
                linkTo="/favorites"
                linkLabel="See all"
                emptyText="No favorites yet."
              >
                {activity.favorites.slice(0, RECENT_COUNT).map((university) => (
                  <li key={university.id} className="activity-row">
                    <Link to={`/universities/${university.id}`}>{university.name}</Link>
                    <span className="muted">{university.city}</span>
                  </li>
                ))}
              </ActivityList>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
