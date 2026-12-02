import { request } from "./apiClient";
import { clearCache, withCache } from "./cacheService";

/*
  Data model (see README "Data models" for the validation rules)

  @typedef {Object} Application           /api/applications/  (one per user)
  @property {number} id
  @property {string} full_name
  @property {string} nationality
  @property {string} date_of_birth       "YYYY-MM-DD"
  @property {string} passport_number
  @property {string} phone_number
  @property {"high_school"|"bachelor"|"other"} education_level
  @property {string} school_name
  @property {number} graduation_year
  @property {string} gpa
  @property {"4"|"5"|"100"} gpa_scale
  @property {"ielts"|"toefl"} language_test
  @property {string} language_score    IELTS 0-9, TOEFL 0-120
  @property {string} motivation_text
  @property {string} extracurricular_activities
  @property {number} submissions_count   how many universities it was sent to
  @property {string} created_at
  @property {string} updated_at

  @typedef {Object} SendResult            POST /api/applications/:id/send/
  @property {string} message             e.g. "Sent to 3 universities"
  @property {number} sent_count
  @property {number} skipped_count       already sent there before
  @property {Array}  skipped
  @property {Array}  invalid
  @property {import("./submissionService").Submission[]} submissions
*/

// All requests here are private: the server only returns the user's own data.

// The list is paginated by the API; one page of 100 is more than enough here
export async function getApplications({ signal } = {}) {
  const data = await withCache("applications", () =>
    request("/applications/?page_size=100", { auth: true, signal })
  );
  return data.results;
}

// Changes make the cached lists old, so we clear them (cache invalidation)
function clearApplicationCaches() {
  clearCache("applications");
  clearCache("submissions");
}

export async function createApplication(values) {
  const created = await request("/applications/", { method: "POST", auth: true, body: values });
  clearApplicationCaches();
  return created;
}

export async function updateApplication(id, values) {
  const updated = await request(`/applications/${id}/`, {
    method: "PUT",
    auth: true,
    body: values,
  });
  clearApplicationCaches();
  return updated;
}

export async function deleteApplication(id) {
  await request(`/applications/${id}/`, { method: "DELETE", auth: true });
  clearApplicationCaches();
}

// items = [{ university: 4, program: 12 | null }, ...]
// Returns { message, sent_count, skipped_count, skipped, invalid, submissions }
export async function sendApplication(id, items) {
  const result = await request(`/applications/${id}/send/`, {
    method: "POST",
    auth: true,
    body: { items },
  });
  clearApplicationCaches();
  return result;
}
