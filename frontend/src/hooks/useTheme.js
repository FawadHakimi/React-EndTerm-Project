import { useContext } from "react";
import { ThemeContext } from "../context/themeContext";

// { theme: "light" | "dark" | "system", resolved: "light" | "dark", setTheme, toggleTheme }
export default function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used inside <ThemeProvider>");
  }
  return context;
}
