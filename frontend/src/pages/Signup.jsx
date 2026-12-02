import { useEffect, useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import GoogleSignInButton from "../components/auth/GoogleSignInButton";
import Button from "../components/ui/Button";
import Icon from "../components/ui/Icon";
import TextField from "../components/ui/TextField";
import useAuth from "../hooks/useAuth";
import useValidatedForm from "../hooks/useValidatedForm";
import { getServerFieldErrors } from "../utils/serverErrors";
import { validateEmail, validatePassword } from "../utils/validators";

const NAME_MAX_LENGTH = 50; // same limit as the Django serializer

const validators = {
  firstName: (value) =>
    value.trim().length > NAME_MAX_LENGTH
      ? `Use at most ${NAME_MAX_LENGTH} characters.`
      : "",
  email: (value) => validateEmail(value),
  password: (value) => validatePassword(value),
  passwordConfirm: (value, values) => {
    if (!value) return "Repeat your password.";
    if (value !== values.password) return "Passwords do not match.";
    return "";
  },
};

// API field name -> our form field name
const SERVER_FIELDS = {
  first_name: "firstName",
  email: "email",
  password: "password",
  password_confirm: "passwordConfirm",
};

const initialValues = {
  firstName: "",
  email: "",
  password: "",
  passwordConfirm: "",
};

export default function Signup() {
  const { user, signup, clearError } = useAuth();
  const location = useLocation();
  const [submitting, setSubmitting] = useState(false);
  const [bannerMessage, setBannerMessage] = useState("");
  const form = useValidatedForm(initialValues, validators);

  useEffect(() => {
    clearError();
  }, [clearError]);

  const from = location.state?.from;
  const redirectTo = from ? `${from.pathname}${from.search}` : "/dashboard";

  // Already signed in (or just signed up): leave this page
  if (user) return <Navigate to={redirectTo} replace />;

  async function handleSubmit(event) {
    event.preventDefault();
    if (submitting) return;

    const formElement = event.currentTarget;
    setBannerMessage("");

    const result = form.validateAll();
    if (!result.isValid) {
      formElement.elements[result.firstInvalid]?.focus();
      return;
    }

    setSubmitting(true);
    try {
      await signup({
        firstName: form.values.firstName.trim(),
        email: form.values.email.trim(),
        password: form.values.password,
        passwordConfirm: form.values.passwordConfirm,
      });
    } catch (err) {
      // Errors for one field (e.g. "email already exists") go under that field
      const fieldErrors = getServerFieldErrors(err, SERVER_FIELDS);
      const firstField = Object.keys(fieldErrors)[0];
      if (firstField) {
        form.setFieldErrors(fieldErrors);
        formElement.elements[firstField]?.focus();
      } else {
        // Network or server problem: show it at the top of the form
        setBannerMessage(err.message);
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-wrap">
      <section className="auth-card" aria-labelledby="signup-title">
        <h1 id="signup-title">Create account</h1>
        <p className="muted">
          One account, one application, many universities in Kazakhstan.
        </p>

        <GoogleSignInButton label="Sign up with Google" />

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          {bannerMessage && (
            <div className="banner banner-error" role="alert">
              <Icon name="error" />
              <span>{bannerMessage}</span>
            </div>
          )}

          <TextField
            label="First name"
            name="firstName"
            autoComplete="given-name"
            maxLength={NAME_MAX_LENGTH}
            helper="Optional"
            value={form.values.firstName}
            onChange={form.handleChange}
            onBlur={form.handleBlur}
            error={form.errors.firstName}
          />

          <TextField
            label="Email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            required
            value={form.values.email}
            onChange={form.handleChange}
            onBlur={form.handleBlur}
            error={form.errors.email}
          />

          <TextField
            label="Password"
            name="password"
            type="password"
            autoComplete="new-password"
            required
            helper="At least 8 characters, with a number and a special character."
            value={form.values.password}
            onChange={form.handleChange}
            onBlur={form.handleBlur}
            error={form.errors.password}
          />

          <TextField
            label="Confirm password"
            name="passwordConfirm"
            type="password"
            autoComplete="new-password"
            required
            value={form.values.passwordConfirm}
            onChange={form.handleChange}
            onBlur={form.handleBlur}
            error={form.errors.passwordConfirm}
          />

          <Button
            type="submit"
            variant="primary"
            className="btn-block"
            loading={submitting}
          >
            Create account
          </Button>
        </form>

        <p className="auth-switch">
          Already have an account?{" "}
          <Link to="/login" state={location.state}>
            Sign in
          </Link>
        </p>
      </section>
    </div>
  );
}
