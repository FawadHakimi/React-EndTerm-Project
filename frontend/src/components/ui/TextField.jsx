import { useId, useState } from "react";
import Icon from "./Icon";

// The app's reusable Input: a label, the control, a helper text and an error.
// as: "input" (default), "select" (pass <option>s as children) or "textarea".
export default function TextField({
  as: Control = "input",
  label,
  error,
  helper,
  required = false,
  type = "text",
  children,
  ...inputProps
}) {
  const id = useId();
  const helperId = `${id}-helper`;
  const errorId = `${id}-error`;
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = Control === "input" && type === "password";

  const describedBy =
    [error ? errorId : null, helper ? helperId : null].filter(Boolean).join(" ") ||
    undefined;

  return (
    <div className="field">
      <label htmlFor={id} className="field-label">
        {label}
        {required && (
          <span className="field-required" aria-hidden="true">
            {" "}
            *
          </span>
        )}
      </label>

      <div className={isPassword ? "field-control has-toggle" : "field-control"}>
        <Control
          id={id}
          type={
            Control === "input" ? (isPassword && showPassword ? "text" : type) : undefined
          }
          className="field-input"
          aria-required={required || undefined}
          aria-invalid={error ? "true" : undefined}
          aria-describedby={describedBy}
          {...inputProps}
        >
          {Control === "select" ? children : undefined}
        </Control>
        {isPassword && (
          <button
            type="button"
            className="icon-btn field-toggle"
            aria-label={showPassword ? "Hide password" : "Show password"}
            aria-pressed={showPassword}
            onClick={() => setShowPassword(!showPassword)}
          >
            <Icon name={showPassword ? "visibility_off" : "visibility"} />
          </button>
        )}
      </div>

      {helper && (
        <p id={helperId} className="field-helper">
          {helper}
        </p>
      )}
      {error && (
        <p id={errorId} className="field-error">
          <Icon name="error" />
          {error}
        </p>
      )}
    </div>
  );
}