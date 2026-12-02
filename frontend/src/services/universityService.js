import { request } from "./apiClient";
import { withCache } from "./cacheService";

const FILTER_OPTIONS_TTL_MS = 10 * 60 * 1000; // cities and languages rarely change

// Turns { city: "Almaty", page: 2, search: "" } into "city=Almaty&page=2".
// Keys are sorted and empty values dropped, so the same filters always give
// the same string (and the same cache key).
export function toQueryString(params) {
  const query = new URLSearchParams();
  for (const key of Object.keys(params).sort()) {
    const value = params[key];
    if (value !== undefined && value !== null && value !== "") {
      query.set(key, String(value));
    }
  }
  return query.toString();
}

// GET /api/universities/?search=...&city=...&page=...
// Returns { count, next, previous, results: [...] }
export function getUniversities(params, { signal } = {}) {
  const query = toQueryString(params);
  return withCache(`universities?${query}`, () =>
    request(`/universities/?${query}`, { signal })
  );
}

// GET /api/universities/:id/  (all fields + programs)
export function getUniversity(id, { signal } = {}) {
  return withCache(`universities/${id}`, () =>
    request(`/universities/${id}/`, { signal })
  );
}

// GET /api/filter-options/ -> { cities, types, languages, degree_levels }
export function getFilterOptions({ signal } = {}) {
  return withCache(
    "filter-options",
    () => request("/filter-options/", { signal }),
    FILTER_OPTIONS_TTL_MS
  );
}
