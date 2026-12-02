import { request } from "./apiClient";
import { clearCache, withCache } from "./cacheService";
import { toQueryString } from "./universityService";

/*
  Data model: one application sent to one university (read only)

  @typedef {Object} Submission            GET /api/submissions/
  @property {number}  id
  @property {number}  application
  @property {string}  application_name
  @property {number}  university
  @property {string}  university_name
  @property {string}  university_city
  @property {?number} program            optional program at that university
  @property {?string} program_name
  @property {"submitted"|"under_review"|"accepted"|"rejected"} status
  @property {string}  status_label       e.g. "Under review"
  @property {string}  submitted_at
*/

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
