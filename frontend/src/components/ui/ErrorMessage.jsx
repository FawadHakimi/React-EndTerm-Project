import Button from "./Button";
import StateMessage from "./StateMessage";

// Shown when loading failed. `error` is an ApiError (or any Error).
// Pass `onRetry` (e.g. useFetch's reload) to show a "Try again" button.
export default function ErrorMessage({
  error,
  title = "Something went wrong",
  onRetry,
}) {
  const offline = error?.status === 0;

  return (
    <div role="alert">
      <StateMessage
        icon={offline ? "wifi_off" : "error"}
        title={offline ? "You are offline" : title}
        action={
          onRetry && (
            <Button variant="tonal" icon="refresh" onClick={onRetry}>
              Try again
            </Button>
          )
        }
      >
        {error?.message || "Please try again in a moment."}
      </StateMessage>
    </div>
  );
}
