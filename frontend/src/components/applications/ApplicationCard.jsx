import { useState } from "react";
import { Link } from "react-router-dom";
import Button from "../ui/Button";
import Card from "../ui/Card";
import StatusBadge from "../ui/StatusBadge";

const EDUCATION_LABELS = { high_school: "High school", bachelor: "Bachelor", other: "Other" };

const dateFormat = new Intl.DateTimeFormat("en", { dateStyle: "medium" });
const formatDate = (value) => dateFormat.format(new Date(value));

export default function ApplicationCard({ application, submissions = [], onEdit, onSend, onDelete }) {
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  async function handleDelete() {
    setDeleting(true);
    setDeleteError("");
    try {
      await onDelete(application);
      // The card disappears after the list reloads
    } catch (error) {
      setDeleteError(error.message);
      setDeleting(false);
      setConfirming(false);
    }
  }

  return (
    <Card as="article" className="app-card" aria-labelledby={`app-${application.id}-title`}>
      <header className="app-card-head">
        <div>
          <h2 id={`app-${application.id}-title`} className="app-card-title">
            {application.full_name}
          </h2>
          <p className="muted">
            {application.nationality} · {EDUCATION_LABELS[application.education_level]} ·{" "}
            {application.language_test.toUpperCase()} {Number(application.language_score)}
          </p>
        </div>
        <p className="app-card-date muted">Updated {formatDate(application.updated_at)}</p>
      </header>

      <p className="app-card-motivation">{application.motivation_text}</p>

      <section className="app-card-subs" aria-label="Submissions">
        <h3>
          Sent to {submissions.length} {submissions.length === 1 ? "university" : "universities"}
        </h3>
        {submissions.length === 0 ? (
          <p className="muted">Not sent yet. Press Send to choose universities.</p>
        ) : (
          <ul className="sub-list">
            {submissions.map((submission) => (
              <li key={submission.id} className="sub-row">
                <div className="sub-info">
                  <Link to={`/universities/${submission.university}`}>{submission.university_name}</Link>
                  <span className="muted">
                    {submission.university_city}
                    {submission.program_name && ` · ${submission.program_name}`}
                  </span>
                </div>
                <StatusBadge status={submission.status} />
              </li>
            ))}
          </ul>
        )}
      </section>

      {deleteError && (
        <p className="field-error" role="alert">
          {deleteError}
        </p>
      )}

      <footer className="app-card-actions">
        {confirming ? (
          <div className="confirm" role="group" aria-label="Confirm delete">
            <span>
              Delete this application
              {submissions.length > 0 && ` and its ${submissions.length} submissions`}?
            </span>
            <Button variant="text" onClick={() => setConfirming(false)} disabled={deleting}>
              Cancel
            </Button>
            <Button variant="danger-text" icon="delete" loading={deleting} onClick={handleDelete}>
              Delete
            </Button>
          </div>
        ) : (
          <>
            <Button variant="danger-text" icon="delete" onClick={() => setConfirming(true)}>
              Delete
            </Button>
            <Button variant="outlined" icon="edit" onClick={() => onEdit(application)}>
              Edit
            </Button>
            <Button variant="primary" icon="send" onClick={() => onSend(application)}>
              Send
            </Button>
          </>
        )}
      </footer>
    </Card>
  );
}
