import { Children, isValidElement, useId, useState } from "react";
import DatePicker from "./DatePicker";
import Icon from "./Icon";
import Select from "./Select";

// <option value="x">Label</option> children -> [{ value, label }] for <Select>
function optionsFrom(children) {
  return Children.toArray(children)
    .filter(isValidElement)
    .map((child) => ({ value: child.props.value ?? "", label: child.props.children }));
}

// The app's reusable Input: a label, the control, a helper text and an error.
// as: "input" (default), "select" (pass <option>s as children) or "textarea".
// "select" and type="date" use the app's own rounded Select and DatePicker.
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
        {Control === "select" ? (
          <Select
            id={id}
            options={optionsFrom(children)}
            aria-required={required || undefined}
            aria-invalid={error ? "true" : undefined}
            aria-describedby={describedBy}
            {...inputProps}
          />
        ) : Control === "input" && type === "date" ? (
          <DatePicker
            id={id}
            aria-required={required || undefined}
            aria-invalid={error ? "true" : undefined}
            aria-describedby={describedBy}
            {...inputProps}
          />
        ) : (
          <Control
            id={id}
            type={Control === "input" ? (isPassword && showPassword ? "text" : type) : undefined}
            className="field-input"
            aria-required={required || undefined}
            aria-invalid={error ? "true" : undefined}
            aria-describedby={describedBy}
            {...inputProps}
          />
        )}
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