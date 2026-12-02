import { useEffect, useRef } from "react";

// Calls onDismiss when the user presses the mouse (or touches) outside ref,
// but only while `active` is true. Used by dropdowns and pop-ups.
export default function useDismiss(ref, active, onDismiss) {
  const onDismissRef = useRef(onDismiss);
  useEffect(() => {
    onDismissRef.current = onDismiss;
  });

  useEffect(() => {
    if (!active) return;

    function handlePointerDown(event) {
      if (ref.current && !ref.current.contains(event.target)) {
        onDismissRef.current();
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [active, ref]);
}
