// Same rules as ApplicationSerializer in Django, so most mistakes are
// caught before the request. Each returns "" when the value is fine.

export const SCORE_RANGES = {
  ielts: { min: 0, max: 9, step: 0.5, hint: "IELTS: 0 to 9, for example 6.5" },
  toefl: { min: 0, max: 120, step: 1, hint: "TOEFL: 0 to 120, for example 90" },
};

export const GPA_SCALES = {
  4: { label: "Out of 4.0", step: 0.01, hint: "For example 3.6" },
  5: { label: "Out of 5.0", step: 0.01, hint: "For example 4.7" },
  100: { label: "Out of 100", step: 0.1, hint: "For example 88" },
};

export const MOTIVATION_MIN = 30;
export const ACTIVITIES_MAX = 2000;

function ageOn(date, today) {
  return today.getFullYear() - date.getFullYear(); // same simple rule as Django
}

function required(message) {
  return (value) => (String(value ?? "").trim() ? "" : message);
}

export const applicationValidators = {
  full_name: (value) => {
    const name = value.trim();
    if (!name) return "Enter your full name.";
    if (name.length < 2) return "Full name is too short.";
    if (name.length > 150) return "Use at most 150 characters.";
    return "";
  },
  nationality: (value) => {
    const text = value.trim();
    if (!text) return "Enter your nationality.";
    if (text.length > 100) return "Use at most 100 characters.";
    return "";
  },
  date_of_birth: (value) => {
    if (!value) return "Choose your date of birth.";
    const date = new Date(`${value}T00:00:00`);
    if (Number.isNaN(date.getTime())) return "Enter a valid date.";
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (date >= today) return "Date of birth must be in the past.";
    const age = ageOn(date, today);
    if (age < 14 || age > 80) return "Age must be between 14 and 80.";
    return "";
  },
  passport_number: (value) => {
    const text = value.replace(/\s/g, "");
    if (!text) return "Enter your passport number.";
    if (!/^[A-Za-z0-9]{6,12}$/.test(text)) return "Use 6-12 letters or digits.";
    return "";
  },
  phone_number: (value) => {
    const text = value.trim();
    if (!text) return "Enter your phone number.";
    const digits = text.replace(/\D/g, "").length;
    if (!/^\+?[0-9 ()-]+$/.test(text) || digits < 7 || digits > 15) {
      return "Enter a valid phone number, for example +7 701 123 4567.";
    }
    return "";
  },
  education_level: required("Choose your education level."),
  school_name: (value) => {
    const text = value.trim();
    if (!text) return "Enter the name of your school.";
    if (text.length < 2) return "School name is too short.";
    if (text.length > 200) return "Use at most 200 characters.";
    return "";
  },
  graduation_year: (value) => {
    if (value === "") return "Enter your graduation year.";
    const year = Number(value);
    const max = new Date().getFullYear() + 1;
    if (!Number.isInteger(year) || year < 1950 || year > max) {
      return `Enter a year between 1950 and ${max}.`;
    }
    return "";
  },
  gpa_scale: required("Choose a scale."),
  gpa: (value, values) => {
    if (value === "") return "Enter your GPA.";
    const gpa = Number(value);
    const max = Number(values.gpa_scale) || 4;
    if (Number.isNaN(gpa)) return "Enter a number.";
    if (gpa < 0 || gpa > max) return `GPA must be between 0 and ${max} on this scale.`;
    if (!/^\d+(\.\d{1,2})?$/.test(String(value).trim())) return "Use at most two decimal places.";
    return "";
  },
  language_test: required("Choose a language test."),
  language_score: (value, values) => {
    if (value === "" || value === null) return "Enter your score.";
    const score = Number(value);
    if (Number.isNaN(score)) return "Enter a number.";
    const range = SCORE_RANGES[values.language_test];
    if (range && (score < range.min || score > range.max)) {
      return `${values.language_test.toUpperCase()} score must be between ${range.min} and ${range.max}.`;
    }
    if (!/^\d+(\.\d)?$/.test(String(value).trim())) return "Use at most one decimal place.";
    return "";
  },
  motivation_text: (value) => {
    const length = value.trim().length;
    if (!length) return "Tell the universities why you want to study with them.";
    if (length < MOTIVATION_MIN) {
      return `Write at least ${MOTIVATION_MIN} characters (${MOTIVATION_MIN - length} more).`;
    }
    return "";
  },
  extracurricular_activities: (value) =>
    value.trim().length > ACTIVITIES_MAX ? `Please keep it under ${ACTIVITIES_MAX} characters.` : "",
};
