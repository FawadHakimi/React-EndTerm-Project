const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Each function returns "" when the value is fine, or an error message.

export function validateEmail(value) {
  const email = value.trim();
  if (!email) return "Enter your email address.";
  if (!EMAIL_PATTERN.test(email)) {
    return "Enter a valid email address, like name@example.com.";
  }
  return "";
}

// Same rules as the Django backend: 8+ characters, a number, a special character
export function validatePassword(value) {
  if (!value) return "Create a password.";
  if (value.length < 8) return "Use at least 8 characters.";
  if (!/\d/.test(value)) return "Add at least one number.";
  if (!/[^A-Za-z0-9]/.test(value)) {
    return "Add at least one special character, like ! or ?.";
  }
  return "";
}