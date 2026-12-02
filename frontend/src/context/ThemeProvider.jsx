import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import storageService from "../services/storageService";
import { ThemeContext } from "./themeContext";

// ---------- The device's own setting (prefers-color-scheme) ----------
// useSyncExternalStore keeps React in sync with something outside React:
// when the user switches their OS to dark mode, this re-renders by itself.
const darkQuery = "(prefers-color-scheme: dark)";

function subscribe(onChange) {
  const media = window.matchMedia(darkQuery);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

const getSystemDark = () => window.matchMedia(darkQuery).matches;

// Browser bar color (Android, installed app) for each theme
const BAR_COLORS = { light: "#FFFFFF", dark: "#172027" };

/*
  theme    = what the user chose: "light", "dark" or "system"
  resolved = what is really shown now: "light" or "dark"

  The CSS colors use light-dark(), so the whole app switches when
  <html data-theme="..."> changes. "system" removes the attribute and the
  browser follows the device.
*/
export default function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(() => storageService.getTheme());
  const systemDark = useSyncExternalStore(subscribe, getSystemDark, () => false);
  const resolved = theme === "system" ? (systemDark ? "dark" : "light") : theme;

  // Apply the theme to the page (outside React's tree, so an effect is right here)
  useEffect(() => {
    const root = document.documentElement;
    if (theme === "system") delete root.dataset.theme;
    else root.dataset.theme = theme;

    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", BAR_COLORS[resolved]);
  }, [theme, resolved]);

  const setTheme = useCallback((next) => {
    setThemeState(next);
    storageService.setTheme(next);
  }, []);

  // The top bar button: switch to the opposite of what is shown now
  const toggleTheme = useCallback(() => {
    setTheme(resolved === "dark" ? "light" : "dark");
  }, [resolved, setTheme]);

  const value = useMemo(
    () => ({ theme, resolved, setTheme, toggleTheme }),
    [theme, resolved, setTheme, toggleTheme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
