import { useEffect, useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import GoogleSignInButton from "../components/auth/GoogleSignInButton";
import Button from "../components/ui/Button";
import Icon from "../components/ui/Icon";
import TextField from "../components/ui/TextField";
import useAuth from "../hooks/useAuth";
import useValidatedForm from "../hooks/useValidatedForm";
import { validateEmail } from "../utils/validators";

const validators = {
  email: (value) => validateEmail(value),
  password: (value) => (value ? "" : "Enter your password."),
};

// Same message for every login problem: we never reveal if an account exists
function getLoginMessage(error) {
  if (error.status === 400 || error.status === 401) {
    return "Email or password is incorrect. Check them and try again.";
  }
  return error.message;
}

export default function Login() {
  const { user, login, error, clearError } = useAuth();
  const location = useLocation();
  const [submitting, setSubmitting] = useState(false);
  const form = useValidatedForm({ email: "", password: "" }, validators);

  useEffect(() => {
    clearError();
  }, [clearError]);

  const from = location.state?.from;
  const redirectTo = from ? `${from.pathname}${from.search}` : "/dashboard";

  // Already signed in (or just signed in): leave this page
  if (user) return <Navigate to={redirectTo} replace />;

  async function handleSubmit(event) {
    event.preventDefault();
    if (submitting) return;

    const formElement = event.currentTarget;
    const result = form.validateAll();
    if (!result.isValid) {
      formElement.elements[result.firstInvalid]?.focus();
      return;
    }

    setSubmitting(true);
    try {
      await login({
        email: form.values.email.trim(),
        password: form.values.password,
      });
    } catch {
      // The error is saved in AuthContext and shown below
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-wrap">
      <section className="auth-card" aria-labelledby="login-title">
        <h1 id="login-title">Sign in</h1>
        <p className="muted">Welcome back. Sign in to see your applications.</p>

        <GoogleSignInButton />

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          {error && (
            <div className="banner banner-error" role="alert">
              <Icon name="error" />
              <span>{getLoginMessage(error)}</span>
            </div>
          )}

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
            autoComplete="current-password"
            required
            value={form.values.password}
            onChange={form.handleChange}
            onBlur={form.handleBlur}
            error={form.errors.password}
          />

          <Button
            type="submit"
            variant="primary"
            className="btn-block"
            loading={submitting}
          >
            Sign in
          </Button>
        </form>

        <p className="auth-switch">
          New here?{" "}
          <Link to="/signup" state={location.state}>
            Create an account
          </Link>
        </p>
      </section>
    </div>
  );
}