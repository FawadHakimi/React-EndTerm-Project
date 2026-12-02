import { useState } from "react";
import { Link } from "react-router-dom";
import Button from "../ui/Button";
import Card from "../ui/Card";
import StatusBadge from "../ui/StatusBadge";

const EDUCATION_LABELS = { high_school: "High school", bachelor: "Bachelor", other: "Other" };

const dateFormat = new Intl.DateTimeFormat("en", { dateStyle: "medium" });
const formatDate = (value) => dateFormat.format(new Date(value));
// "2006-03-15" is a calendar day: read it as local time, not UTC
const formatDay = (value) => dateFormat.format(new Date(`${value}T00:00:00`));

// Only the last 3 characters of the passport are shown on screen
function maskPassport(value) {
  if (!value) return "Not given";
  return `${"•".repeat(Math.max(value.length - 3, 0))}${value.slice(-3)}`;
}

function formatGpa(application) {
  if (application.gpa === null || application.gpa === undefined) return "Not given";
  const max = application.gpa_scale === "100" ? "100" : `${application.gpa_scale}.0`;
  return `${Number(application.gpa)} / ${max}`;
}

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
          <p className="app-card-date muted">Last updated {formatDate(application.updated_at)}</p>
        </div>
      </header>

      <dl className="app-details">
        <div>
          <dt>Nationality</dt>
          <dd>{application.nationality}</dd>
        </div>
        <div>
          <dt>Date of birth</dt>
          <dd>{formatDay(application.date_of_birth)}</dd>
        </div>
        <div>
          <dt>Passport</dt>
          <dd className="num">{maskPassport(application.passport_number)}</dd>
        </div>
        <div>
          <dt>Phone</dt>
          <dd>{application.phone_number || "Not given"}</dd>
        </div>
        <div>
          <dt>Education</dt>
          <dd>
            {EDUCATION_LABELS[application.education_level]}
            {application.graduation_year && `, ${application.graduation_year}`}
          </dd>
        </div>
        <div>
          <dt>School</dt>
          <dd>{application.school_name || "Not given"}</dd>
        </div>
        <div>
          <dt>GPA</dt>
          <dd className="num">{formatGpa(application)}</dd>
        </div>
        <div>
          <dt>Language test</dt>
          <dd className="num">
            {application.language_test.toUpperCase()} {Number(application.language_score)}
          </dd>
        </div>
      </dl>

      <div className="app-card-text">
        <h3>Motivation</h3>
        <p className="app-card-motivation">{application.motivation_text}</p>
        {application.extracurricular_activities && (
          <>
            <h3>Extracurricular activities</h3>
            <p className="app-card-motivation">{application.extracurricular_activities}</p>
          </>
        )}
      </div>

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
              Delete your application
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
