// size: "md" (20px), "lg" (24px) or "xl" (48px)
export default function Icon({ name, filled = false, size = "md", className = "" }) {
  const classes = [
    "icon",
    size === "lg" && "icon-lg",
    size === "xl" && "icon-xl",
    filled && "filled",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <span className={classes} aria-hidden="true">
      {name}
    </span>
  );
}