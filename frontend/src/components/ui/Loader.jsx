import { useEffect, useState } from "react";

export default function Loader({ text = "Loading...", delay = 200 }) {
  const [visible, setVisible] = useState(delay === 0);

  useEffect(() => {
    if (delay === 0) return;
    const timerId = setTimeout(() => setVisible(true), delay);
    return () => clearTimeout(timerId);
  }, [delay]);

  if (!visible) return null;

  return (
    <div className="loader" role="status" aria-live="polite">
      <span className="spinner" aria-hidden="true" />
      <span>{text}</span>
    </div>
  );
}