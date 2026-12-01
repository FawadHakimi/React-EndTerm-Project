import { useEffect, useState } from "react";

// Returns `value`, but only after it stopped changing for `delay` ms.
// Example: the search box updates on every key, the API call waits for a pause.
export default function useDebounce(value, delay = 400) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timerId = setTimeout(() => setDebouncedValue(value), delay);
    // A new key press clears the old timer, so only the last value wins
    return () => clearTimeout(timerId);
  }, [value, delay]);

  return debouncedValue;
}
