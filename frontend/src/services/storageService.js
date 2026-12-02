// The ONLY place in the app that touches localStorage.
const KEYS = {
  access: "kzhub.access",
  refresh: "kzhub.refresh",
  user: "kzhub.user",
  guestFavorites: "kzhub.guestFavorites",
  theme: "kzhub.theme",
  compare: "kzhub.compare",
};

const THEMES = ["light", "dark", "system"];

function readRaw(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeRaw(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Storage can be full or blocked. The app still works without it.
  }
}

function removeRaw(key) {
  try {
    localStorage.removeItem(key);
  } catch {
    // ignore
  }
}

const storageService = {
  // Generic helpers (used later for guest favorites)
  getJSON(key, fallback = null) {
    const raw = readRaw(key);
    if (raw === null) return fallback;
    try {
      return JSON.parse(raw);
    } catch {
      return fallback;
    }
  },
  setJSON(key, value) {
    writeRaw(key, JSON.stringify(value));
  },
  remove(key) {
    removeRaw(key);
  },

  // Auth session
  getAccessToken: () => readRaw(KEYS.access),
  setAccessToken: (token) => writeRaw(KEYS.access, token),
  getRefreshToken: () => readRaw(KEYS.refresh),
  setRefreshToken: (token) => writeRaw(KEYS.refresh, token),
  setTokens({ access, refresh }) {
    writeRaw(KEYS.access, access);
    writeRaw(KEYS.refresh, refresh);
  },
  getUser() {
    return this.getJSON(KEYS.user, null);
  },
  setUser(user) {
    this.setJSON(KEYS.user, user);
  },
  clearSession() {
    removeRaw(KEYS.access);
    removeRaw(KEYS.refresh);
    removeRaw(KEYS.user);
  },

  // Guest favorites: a list of university objects saved on this device.
  // They are merged into the account after login, then removed.
  getGuestFavorites() {
    const list = this.getJSON(KEYS.guestFavorites, []);
    return Array.isArray(list) ? list.filter((item) => item && Number.isInteger(item.id)) : [];
  },
  setGuestFavorites(list) {
    this.setJSON(KEYS.guestFavorites, list);
  },
  clearGuestFavorites() {
    removeRaw(KEYS.guestFavorites);
  },

  // Color theme chosen by the user: "light", "dark" or "system" (follow the device)
  getTheme() {
    const value = readRaw(KEYS.theme);
    return THEMES.includes(value) ? value : "system";
  },
  setTheme(value) {
    if (value === "system") removeRaw(KEYS.theme);
    else writeRaw(KEYS.theme, value);
  },

  // Universities picked for comparison: [{ id, name }] (at most 3)
  getCompareList() {
    const list = this.getJSON(KEYS.compare, []);
    return Array.isArray(list)
      ? list.filter((item) => item && Number.isInteger(item.id) && typeof item.name === "string")
      : [];
  },
  setCompareList(list) {
    if (list.length) this.setJSON(KEYS.compare, list);
    else removeRaw(KEYS.compare);
  },
};

export default storageService;