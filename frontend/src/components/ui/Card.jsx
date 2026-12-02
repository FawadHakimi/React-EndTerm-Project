// A white box with a border. `interactive` adds the hover effect
// (use it for cards that open a page). `as` changes the HTML tag.
export default function Card({
  as: Tag = "div",
  interactive = false,
  className = "",
  children,
  ...props
}) {
  const classes = ["card", interactive && "card-interactive", className]
    .filter(Boolean)
    .join(" ");

  return (
    <Tag className={classes} {...props}>
      {children}
    </Tag>
  );
}
