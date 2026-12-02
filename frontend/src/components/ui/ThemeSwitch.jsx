import useTheme from "../../hooks/useTheme";
import Segmented from "./Segmented";

const OPTIONS = [
  { value: "light", label: "Light", icon: "light_mode" },
  { value: "dark", label: "Dark", icon: "dark_mode" },
  { value: "system", label: "System", icon: "contrast" },
];

export default function ThemeSwitch() {
  const { theme, setTheme } = useTheme();
  return <Segmented label="Color theme" options={OPTIONS} value={theme} onChange={setTheme} />;
}
