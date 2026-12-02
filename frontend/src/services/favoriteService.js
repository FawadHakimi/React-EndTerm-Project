import { request } from "./apiClient";
import storageService from "./storageService";

/*
  Data model

  @typedef {Object} Favorite              GET /api/favorites/  (signed in)
  @property {number} id
  @property {import("./universityService").University} university
  @property {string} created_at

  Guests: only university card data is kept on the device (storageService),
  and it is merged into the account on login (POST /api/favorites/sync/).
*/

// The API returns [{ id, university: {...}, created_at }].
// The app only needs the university objects.
function toUniversities(favorites) {
  return favorites.map((favorite) => favorite.university);
}

// Keep only the fields a university card needs (the details page has more)
export function toCardShape(university) {
  const {
    id,
    name,
    city,
    type,
    founded_year,
    languages,
    tuition_per_year,
    has_dormitory,
    has_scholarships,
    students_count,
  } = university;
  return {
    id,
    name,
    city,
    type,
    founded_year,
    languages,
    tuition_per_year,
    has_dormitory,
    has_scholarships,
    students_count,
  };
}

// ---------- Signed-in user (saved in the database) ----------

export async function getFavorites({ signal } = {}) {
  const favorites = await request("/favorites/", { auth: true, signal });
  return toUniversities(favorites);
}

export function addFavorite(universityId) {
  return request("/favorites/", {
    method: "POST",
    auth: true,
    body: { university: universityId },
  });
}

export function removeFavorite(universityId) {
  return request(`/favorites/${universityId}/`, { method: "DELETE", auth: true });
}

// Sends the guest's ids; the server adds the missing ones and returns
// the full list of the account's favorites.
export async function syncFavorites(universityIds, { signal } = {}) {
  const favorites = await request("/favorites/sync/", {
    method: "POST",
    auth: true,
    body: { university_ids: universityIds },
    signal,
  });
  return toUniversities(favorites);
}

// ---------- Guest (saved on this device) ----------

export function getGuestFavorites() {
  return storageService.getGuestFavorites();
}

export function saveGuestFavorites(universities) {
  storageService.setGuestFavorites(universities);
}

export function clearGuestFavorites() {
  storageService.clearGuestFavorites();
}
