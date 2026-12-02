import ICONS from "./iconPaths";

/*
  The app's icons: Iconsax (soft 1.5px rounded lines), drawn as inline SVG
  (they work offline and take the text color). The list lives in
  scripts/build-icons.mjs.

  size:   "md" (20px), "lg" (24px) or "xl" (48px). CSS can change it with font-size.
  filled: the solid version, used for "on" states (active tab, saved heart).
  weight: "regular" | "fill" | "duotone" (two-tone "bulk", for large decorative icons).
*/
export default function Icon({ name, filled = false, weight, size = "md", className = "" }) {
  const shapes = ICONS[name] ?? ICONS.help;
  const style = weight ?? (filled ? "fill" : "regular");
  const classes = ["icon", size === "lg" && "icon-lg", size === "xl" && "icon-xl", className]
    .filter(Boolean)
    .join(" ");

  return (
    <svg
      className={classes}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      focusable="false"
      // Fixed markup from our own generated file, never from users
      dangerouslySetInnerHTML={{ __html: shapes[style] ?? shapes.regular }}
    />
  );
}
