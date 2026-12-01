import { useCallback, useEffect, useMemo, useState } from "react";
import * as applicationService from "../services/applicationService";
import { clearSubmissionsCache, getSubmissions } from "../services/submissionService";
import useFetch from "./useFetch";

// While some submissions are still waiting for a decision, ask the server
// again every 15 s, so the user sees statuses move forward by themselves.
const STATUS_POLL_MS = 15 * 1000;
const PENDING = new Set(["submitted", "under_review"]);

export default function useApplications() {
  // A new version after every change -> both lists load again
  const [version, setVersion] = useState(0);
  const [pollCount, setPollCount] = useState(0);

  const applications = useFetch(
    `applications#${version}`,
    (signal) => applicationService.getApplications({ signal }),
    { keepPreviousData: true }
  );
  const submissions = useFetch(
    `submissions#${version}#${pollCount}`,
    (signal) => getSubmissions({}, { signal }),
    { keepPreviousData: true }
  );

  const submissionList = useMemo(() => submissions.data?.results ?? [], [submissions.data]);

  // { applicationId: [submission, ...] }
  const submissionsByApplication = useMemo(() => {
    const groups = {};
    for (const submission of submissionList) {
      (groups[submission.application] ??= []).push(submission);
    }
    return groups;
  }, [submissionList]);

  const hasPending = submissionList.some((submission) => PENDING.has(submission.status));

  const refreshStatuses = useCallback(() => {
    clearSubmissionsCache();
    setPollCount((count) => count + 1);
  }, []);

  useEffect(() => {
    if (!hasPending) return;
    const timerId = setInterval(refreshStatuses, STATUS_POLL_MS);
    return () => clearInterval(timerId);
  }, [hasPending, refreshStatuses]);

  const afterChange = useCallback(() => setVersion((v) => v + 1), []);

  // Each action returns the server's answer and reloads the lists.
  // Errors are thrown to the caller, which shows them next to the form.
  const createApplication = useCallback(
    async (values) => {
      const created = await applicationService.createApplication(values);
      afterChange();
      return created;
    },
    [afterChange]
  );

  const updateApplication = useCallback(
    async (id, values) => {
      const updated = await applicationService.updateApplication(id, values);
      afterChange();
      return updated;
    },
    [afterChange]
  );

  const deleteApplication = useCallback(
    async (id) => {
      await applicationService.deleteApplication(id);
      afterChange();
    },
    [afterChange]
  );

  const sendApplication = useCallback(
    async (id, items) => {
      const result = await applicationService.sendApplication(id, items);
      afterChange();
      return result;
    },
    [afterChange]
  );

  return {
    applications: applications.data ?? [],
    hasLoaded: applications.data !== null,
    loading: applications.loading,
    error: applications.error,
    reload: applications.reload,
    submissions: submissionList,
    submissionsByApplication,
    submissionsError: submissions.error,
    hasPending,
    refreshStatuses,
    createApplication,
    updateApplication,
    deleteApplication,
    sendApplication,
  };
}
