import { request } from "./apiClient";
import { withCache } from "./cacheService";

/*
  Data models (returned by the Django API, see README "Data models")

  @typedef {Object} University            GET /api/universities/  (list item)
  @property {number}   id
  @property {string}   name
  @property {string}   city
  @property {"state"|"private"|"national"} type
  @property {number}   founded_year
  @property {string[]} languages         e.g. ["Kazakh", "English"]
  @property {number}   tuition_per_year  USD, approximate
  @property {boolean}  has_dormitory
  @property {boolean}  has_scholarships
  @property {number}   students_count
  @property {?number}  rank              1 = best-known, null if not ranked

  @typedef {Object} Program
  @property {number} id
  @property {string} name
  @property {"bachelor"|"master"} degree_level
  @property {string} field_of_study
  @property {string} language
  @property {number} duration_years

  @typedef {University & { website: string, description: string, programs: Program[] }} UniversityDetails
                                          GET /api/universities/:id/

  @typedef {Object} Page                  every list endpoint
  @property {number} count               total results (all pages)
  @property {?string} next
  @property {?string} previous
  @property {Array} results              the current page
*/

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
