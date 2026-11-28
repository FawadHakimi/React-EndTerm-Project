import Button from "../components/ui/Button";
import StateMessage from "../components/ui/StateMessage";

export default function NotFound() {
  return (
    <StateMessage
      icon="search_off"
      title="Page not found"
      action={
        <Button variant="primary" to="/">
          Go to home
        </Button>
      }
    >
      The page you are looking for does not exist or was moved.
    </StateMessage>
  );
}