// Same rules as ApplicationSerializer in Django, so most mistakes are
// caught before the request. Each returns "" when the value is fine.

export const SCORE_RANGES = {
  ielts: { min: 0, max: 9, step: 0.5, hint: "IELTS: 0 to 9, for example 6.5" },
  toefl: { min: 0, max: 120, step: 1, hint: "TOEFL: 0 to 120, for example 90" },
};

export const MOTIVATION_MIN = 30;

function ageOn(date, today) {
  return today.getFullYear() - date.getFullYear(); // same simple rule as Django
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
    if (!value) return "Enter your date of birth.";
    const date = new Date(`${value}T00:00:00`);
    if (Number.isNaN(date.getTime())) return "Enter a valid date.";
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (date >= today) return "Date of birth must be in the past.";
    const age = ageOn(date, today);
    if (age < 14 || age > 80) return "Age must be between 14 and 80.";
    return "";
  },
  education_level: (value) => (value ? "" : "Choose your education level."),
  language_test: (value) => (value ? "" : "Choose a language test."),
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
};
