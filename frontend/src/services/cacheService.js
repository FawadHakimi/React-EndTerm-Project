// A small in-memory cache for GET requests (lives until the page reloads).
// Services use it so going back to a list does not ask the server again.
// After a change (create, update, delete, send) the service calls
// clearCache("prefix") so the next read gets fresh data.

const DEFAULT_TTL_MS = 60 * 1000; // 1 minute
const MAX_ENTRIES = 50;

const store = new Map(); // key -> { data, expiresAt }

export function getCached(key) {
  const entry = store.get(key);
  if (!entry) return undefined;
  if (Date.now() > entry.expiresAt) {
    store.delete(key);
    return undefined;
  }
  return entry.data;
}

export function setCached(key, data, ttlMs = DEFAULT_TTL_MS) {
  // Keep the cache small: drop the oldest entry when it is full
  if (store.size >= MAX_ENTRIES && !store.has(key)) {
    store.delete(store.keys().next().value);
  }
  store.set(key, { data, expiresAt: Date.now() + ttlMs });
}

// Returns cached data if it is still fresh, otherwise runs `loader`
// and saves its result. A failed or cancelled request is never saved.
export async function withCache(key, loader, ttlMs = DEFAULT_TTL_MS) {
  const cached = getCached(key);
  if (cached !== undefined) return cached;

  const data = await loader();
  setCached(key, data, ttlMs);
  return data;
}

// clearCache()               -> clear everything (e.g. on logout)
// clearCache("applications") -> clear every key that starts with it
export function clearCache(prefix) {
  if (!prefix) {
    store.clear();
    return;
  }
  for (const key of store.keys()) {
    if (key.startsWith(prefix)) store.delete(key);
  }
}
