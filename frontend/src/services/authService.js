import { request } from "./apiClient";
import { clearCache } from "./cacheService";
import { getGoogleIdToken } from "./firebaseAuth";
import storageService from "./storageService";

function saveSession(data) {
  clearCache(); // never show cached data of a previous user

  storageService.setTokens({ access: data.access, refresh: data.refresh });
  storageService.setUser(data.user);
}

export async function signup({ email, firstName, password, passwordConfirm }) {
  const data = await request("/auth/signup/", {
    method: "POST",
    body: {
      email,
      first_name: firstName,
      password,
      password_confirm: passwordConfirm,
    },
  });
  saveSession(data);
  return data.user;
}

export async function login({ email, password }) {
  const data = await request("/auth/login/", {
    method: "POST",
    body: { email, password },
  });
  saveSession(data);
  return data.user;
}

// Google (Firebase) sign-in. Creates the account the first time.
// Returns { user, created }.
export async function loginWithGoogle() {
  const idToken = await getGoogleIdToken();
  const data = await request("/auth/google/", {
    method: "POST",
    body: { id_token: idToken },
  });
  saveSession(data);
  return { user: data.user, created: data.created };
}

export function logout() {
  storageService.clearSession();
  clearCache();
}

export async function fetchCurrentUser() {
  const user = await request("/auth/me/", { auth: true });
  storageService.setUser(user);
  return user;
}

export function hasSession() {
  return Boolean(storageService.getRefreshToken());
}

export function getCachedUser() {
  return storageService.getUser();
}