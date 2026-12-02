import { useCallback, useEffect, useRef, useState } from "react";

/*
  Loads data and tracks { data, loading, error }.

  key      A string that describes the request, e.g. "universities?page=2".
           A new request starts ONLY when the key changes, so re-renders
           with the same values never send duplicate requests.
           Pass null to skip loading (e.g. an invalid id).
  fetcher  (signal) => Promise. Give `signal` to the service, so an old
           request is cancelled when the key changes or the page closes.
  options  keepPreviousData: keep showing the old data while the new one
           loads (nice for pagination, so the list does not flash empty).
*/
export default function useFetch(key, fetcher, { keepPreviousData = false } = {}) {
  const [reloadCount, setReloadCount] = useState(0);
  // The last finished request: which one it was, and what it returned
  const [result, setResult] = useState({ requestId: null, data: null, error: null });

  // One id per request; "Try again" makes a new id for the same key
  const requestId = key === null ? null : `${key}#${reloadCount}`;

  // Always call the newest fetcher, without restarting the effect when the
  // page passes a new arrow function on every render
  const fetcherRef = useRef(fetcher);
  useEffect(() => {
    fetcherRef.current = fetcher;
  });

  useEffect(() => {
    if (requestId === null) return;

    const controller = new AbortController();

    fetcherRef
      .current(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          setResult({ requestId, data, error: null });
        }
      })
      .catch((error) => {
        // A cancelled request is not an error: a newer one replaced it
        if (controller.signal.aborted || error.name === "AbortError") return;
        setResult({ requestId, data: null, error });
      });

    // Runs when the key changes or the component unmounts:
    // the old response can never overwrite the new one
    return () => controller.abort();
  }, [requestId]);

  // For "Try again" buttons
  const reload = useCallback(() => setReloadCount((count) => count + 1), []);

  if (requestId === null) {
    return { data: null, loading: false, error: null, reload };
  }

  const isCurrent = result.requestId === requestId;
  return {
    data: isCurrent || keepPreviousData ? result.data : null,
    loading: !isCurrent,
    error: isCurrent ? result.error : null,
    reload,
  };
}
