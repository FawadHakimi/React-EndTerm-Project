import { Link } from "react-router-dom";
import Icon from "./Icon";

// variant: "primary" | "tonal" | "outlined" | "text" | "danger-text"
// Pass `to` to make it a link that looks like a button.
export default function Button({
  variant = "tonal",
  icon,
  loading = false,
  to,
  className = "",
  children,
  ...props
}) {
  const classes = [
    "btn",
    `btn-${variant}`,
    icon && "has-icon",
    loading && "is-loading",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const content = (
    <>
      {loading ? (
        <span className="spinner" aria-hidden="true" />
      ) : icon ? (
        <Icon name={icon} />
      ) : null}
      <span>{children}</span>
    </>
  );

  if (to) {
    return (
      <Link to={to} className={classes} {...props}>
        {content}
      </Link>
    );
  }

  return (
    <button
      type="button"
      className={classes}
      aria-busy={loading || undefined}
      {...props}
    >
      {content}
    </button>
  );
}