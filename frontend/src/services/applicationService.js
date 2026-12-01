import { request } from "./apiClient";
import { clearCache, withCache } from "./cacheService";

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
