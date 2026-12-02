import { request } from "./apiClient";
import { clearCache, withCache } from "./cacheService";
import { toQueryString } from "./universityService";

// Statuses change over time on the server, so keep them only briefly
const SUBMISSIONS_TTL_MS = 10 * 1000;

// GET /api/submissions/?status=accepted&city=Almaty&application=3
// Returns { count, results: [...] }
export function getSubmissions(params = {}, { signal } = {}) {
  const query = toQueryString({ page_size: 100, ...params });
  return withCache(
    `submissions?${query}`,
    () => request(`/submissions/?${query}`, { auth: true, signal }),
    SUBMISSIONS_TTL_MS
  );
}

// Used by "Refresh statuses": the next read asks the server again
export function clearSubmissionsCache() {
  clearCache("submissions");
}
