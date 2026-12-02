import { clearCache } from "./cacheService";
import storageService from "./storageService";

const API_URL = import.meta.env.VITE_API_URL;

// AuthProvider listens to this event to log the user out in the UI
export const AUTH_EXPIRED_EVENT = "auth:expired";

export class ApiError extends Error {
  constructor(message, status, data = null) {
    super(message);
    this.name = "ApiError";
    this.status = status; // 0 means "could not reach the server"
    this.data = data; // the raw error body from the API
  }
}

function getErrorMessage(data, status) {
  if (data && typeof data === "object") {
    if (typeof data.detail === "string") return data.detail;
    const first = Object.values(data)[0];
    if (Array.isArray(first) && typeof first[0] === "string") return first[0];
    if (typeof first === "string") return first;
  }
  if (status >= 500) {
    return "The server had a problem. Please try again in a moment.";
  }
  return "Something went wrong. Please try again.";
}

async function parseBody(response) {
  if (response.status === 204) return null;
  try {
    return await response.json();
  } catch {
    return null;
  }
}

function toNetworkError(error) {
  if (error.name === "AbortError") return error; // cancelled on purpose
  return new ApiError(
    "Cannot reach the server. Check your internet connection and try again.",
    0
  );
}

function expireSession() {
  storageService.clearSession();
  clearCache();
  window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT));
}

// ---------- Refreshing the access token ----------
// If several requests fail at the same time, they share ONE refresh call.
let refreshPromise = null;

async function doRefresh() {
  const refresh = storageService.getRefreshToken();
  if (!refresh) {
    expireSession();
    throw new ApiError("Your session expired. Please log in again.", 401);
  }

  let response;
  try {
    response = await fetch(`${API_URL}/auth/refresh/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh }),
    });
  } catch {
    throw new ApiError("Cannot reach the server.", 0);
  }

  if (response.status >= 500) {
    throw new ApiError("The server had a problem. Please try again.", response.status);
  }
  if (!response.ok) {
    expireSession();
    throw new ApiError("Your session expired. Please log in again.", 401);
  }

  const data = await response.json();
  storageService.setAccessToken(data.access);
  if (data.refresh) storageService.setRefreshToken(data.refresh);
  return data.access;
}

function refreshAccessToken() {
  if (!refreshPromise) {
    refreshPromise = doRefresh().finally(() => {
      refreshPromise = null;
    });
  }
  return refreshPromise;
}

// ---------- The main function ----------
// auth: true  -> sends the access token (and refreshes it if it expired)
// signal      -> an AbortController signal to cancel the request
export async function request(
  path,
  { method = "GET", body, auth = false, signal } = {}
) {
  function send(token) {
    const headers = { Accept: "application/json" };
    if (body !== undefined) headers["Content-Type"] = "application/json";
    if (token) headers.Authorization = `Bearer ${token}`;

    return fetch(`${API_URL}${path}`, {
      method,
      headers,
      signal,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  }

  let response;
  try {
    response = await send(auth ? storageService.getAccessToken() : null);
  } catch (error) {
    throw toNetworkError(error);
  }

  if (response.status === 401 && auth) {
    const newToken = await refreshAccessToken();
    try {
      response = await send(newToken);
    } catch (error) {
      throw toNetworkError(error);
    }
  }

  const data = await parseBody(response);
  if (!response.ok) {
    throw new ApiError(getErrorMessage(data, response.status), response.status, data);
  }
  return data;
}