import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import ApplicationCard from "../components/applications/ApplicationCard";
import ApplicationForm from "../components/applications/ApplicationForm";
import SendPanel from "../components/applications/SendPanel";
import Button from "../components/ui/Button";
import EmptyState from "../components/ui/EmptyState";
import ErrorMessage from "../components/ui/ErrorMessage";
import Icon from "../components/ui/Icon";
import Loader from "../components/ui/Loader";
import useApplications from "../hooks/useApplications";
import useFetch from "../hooks/useFetch";
import { getUniversity } from "../services/universityService";

function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

/*
  What is open lives in the URL, so the back button closes it:
  /applications                    the list
  /applications?mode=new           the create form
  /applications?edit=3             the edit form
  /applications?send=3             the send panel
  ...&university=22                (from "Apply" on a university page)
*/
export default function Applications() {
  const apps = useApplications();
  const [params, setParams] = useSearchParams();
  const [flash, setFlash] = useState("");

  const mode = params.get("mode");
  const editId = parseId(params.get("edit"));
  const sendId = parseId(params.get("send"));
  const preselectId = parseId(params.get("university"));

  const editing = editId ? apps.applications.find((a) => a.id === editId) : null;
  const sending = sendId ? apps.applications.find((a) => a.id === sendId) : null;

  // Name of the university from "Apply" (cached from the details page)
  const preselect = useFetch(preselectId ? `universities/${preselectId}` : null, (signal) =>
    getUniversity(preselectId, { signal })
  );

  const sentIdsByApplication = useMemo(() => {
    const result = {};
    for (const [appId, list] of Object.entries(apps.submissionsByApplication)) {
      result[appId] = new Set(list.map((submission) => submission.university));
    }
    return result;
  }, [apps.submissionsByApplication]);

  function open(next) {
    const query = {};
    for (const [key, value] of Object.entries(next)) if (value) query[key] = String(value);
    if (Object.keys(query).length > 0) setFlash(""); // opening something: old message is stale
    setParams(query);
    window.scrollTo({ top: 0 });
  }

  const closeAll = () => open({});
  const keepPreselect = preselectId ? { university: preselectId } : {};

  // ---------- Actions ----------
  async function handleCreate(values) {
    const created = await apps.createApplication(values);
    if (preselectId) {
      // Came from "Apply": go straight to sending it there
      open({ send: created.id, university: preselectId });
    } else {
      setFlash("Application created. Press Send to choose universities.");
      closeAll();
    }
  }

  async function handleUpdate(values) {
    await apps.updateApplication(editId, values);
    setFlash("Changes saved.");
    closeAll();
  }

  async function handleDelete(application) {
    await apps.deleteApplication(application.id);
    setFlash(`Application for ${application.full_name} was deleted.`);
  }

  // ---------- What to show ----------
  function renderMain() {
    if (apps.error && !apps.hasLoaded) {
      return <ErrorMessage error={apps.error} title="Could not load your applications" onRetry={apps.reload} />;
    }
    if (!apps.hasLoaded) return <Loader text="Loading your applications..." />;

    const noApplications = apps.applications.length === 0;

    // Create form (also opens by itself when "Apply" was pressed with no application yet)
    if (mode === "new" || (preselectId && noApplications && !sendId)) {
      return (
        <>
          {preselectId && preselect.data && (
            <div className="banner banner-info">
              <Icon name="info" />
              <span>
                Create your application first. Next, you can send it to {preselect.data.name}.
              </span>
            </div>
          )}
          <ApplicationForm onSubmit={handleCreate} onCancel={closeAll} />
        </>
      );
    }

    if (editId) {
      if (!editing) return <NotFoundState onBack={closeAll} />;
      return (
        <ApplicationForm key={editing.id} application={editing} onSubmit={handleUpdate} onCancel={closeAll} />
      );
    }

    if (sendId) {
      if (!sending) return <NotFoundState onBack={closeAll} />;
      return (
        <SendPanel
          key={sending.id}
          application={sending}
          sentIds={sentIdsByApplication[sending.id] ?? new Set()}
          initialUniversityId={preselectId}
          onSend={(items) => apps.sendApplication(sending.id, items)}
          onClose={closeAll}
        />
      );
    }

    if (noApplications) {
      return (
        <EmptyState
          icon="description"
          title="No applications yet"
          action={
            <Button variant="primary" icon="add" onClick={() => open({ mode: "new" })}>
              Create application
            </Button>
          }
        >
          Write your application once, then send it to as many universities as you like.
        </EmptyState>
      );
    }

    return (
      <>
        {preselectId && preselect.data && (
          <div className="banner banner-info">
            <Icon name="info" />
            <span>Press Send on an application to send it to {preselect.data.name}.</span>
          </div>
        )}

        {apps.hasPending && (
          <div className="status-note">
            <span className="muted">
              <Icon name="autorenew" /> Statuses update automatically.
            </span>
            <Button variant="text" icon="refresh" onClick={apps.refreshStatuses}>
              Refresh now
            </Button>
          </div>
        )}

        {apps.submissionsError && (
          <p className="field-error" role="alert">
            Could not load submission statuses: {apps.submissionsError.message}
          </p>
        )}

        <div className="app-list">
          {apps.applications.map((application) => (
            <ApplicationCard
              key={application.id}
              application={application}
              submissions={apps.submissionsByApplication[application.id]}
              onEdit={(a) => open({ edit: a.id })}
              onSend={(a) => open({ send: a.id, ...keepPreselect })}
              onDelete={handleDelete}
            />
          ))}
        </div>
      </>
    );
  }

  const listOpen = !mode && !editId && !sendId;

  return (
    <section className="apps-page">
      <header className="apps-head">
        <div>
          <h1>My applications</h1>
          {apps.hasLoaded && (
            <p className="muted">
              {apps.applications.length} {apps.applications.length === 1 ? "application" : "applications"} ·{" "}
              {apps.submissions.length} sent
            </p>
          )}
        </div>
        {listOpen && apps.hasLoaded && apps.applications.length > 0 && (
          <Button variant="primary" icon="add" onClick={() => open({ mode: "new", ...keepPreselect })}>
            New application
          </Button>
        )}
      </header>

      {flash && listOpen && (
        <div className="banner banner-success" role="status">
          <Icon name="check_circle" />
          <span>{flash}</span>
          <button type="button" className="icon-btn banner-close" aria-label="Dismiss" onClick={() => setFlash("")}>
            <Icon name="close" />
          </button>
        </div>
      )}

      {renderMain()}
    </section>
  );
}

function NotFoundState({ onBack }) {
  return (
    <EmptyState
      icon="search_off"
      title="Application not found"
      action={<Button onClick={onBack}>Back to my applications</Button>}
    >
      It may have been deleted, or the link is wrong.
    </EmptyState>
  );
}
