import StateMessage from "./StateMessage";

// Shown when a list loaded fine but has nothing in it.
// `action` is optional, e.g. <Button to="/universities">Browse universities</Button>
export default function EmptyState({ icon = "inbox", title, children, action }) {
  return (
    <StateMessage icon={icon} title={title} action={action}>
      {children}
    </StateMessage>
  );
}
