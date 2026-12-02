import { useState } from "react";
import useValidatedForm from "../../hooks/useValidatedForm";
import {
  ACTIVITIES_MAX,
  applicationValidators,
  GPA_SCALES,
  MOTIVATION_MIN,
  SCORE_RANGES,
} from "../../utils/applicationValidators";
import { getServerFieldErrors } from "../../utils/serverErrors";
import Button from "../ui/Button";
import Card from "../ui/Card";
import Icon from "../ui/Icon";
import TextField from "../ui/TextField";

const EMPTY = {
  full_name: "",
  nationality: "",
  date_of_birth: "",
  passport_number: "",
  phone_number: "",
  education_level: "",
  school_name: "",
  graduation_year: "",
  gpa: "",
  gpa_scale: "4",
  language_test: "ielts",
  language_score: "",
  motivation_text: "",
  extracurricular_activities: "",
};

const FIELDS = Object.keys(EMPTY);
// API field names are the same as ours
const SERVER_FIELDS = Object.fromEntries(FIELDS.map((name) => [name, name]));

function toFormValues(application) {
  if (!application) return EMPTY;
  const values = {};
  for (const name of FIELDS) {
    values[name] = application[name] == null ? EMPTY[name] : String(application[name]);
  }
  // "3.60" from the API is shown as "3.6"
  if (values.gpa) values.gpa = String(Number(values.gpa));
  return values;
}

// Today minus 14 years: the latest birth date the form allows
function maxBirthDate() {
  const date = new Date();
  date.setFullYear(date.getFullYear() - 14);
  return date.toISOString().slice(0, 10);
}

// Students who finish school next year can apply already
function maxGraduationYear() {
  return new Date().getFullYear() + 1;
}

/*
  Create and edit use the same form.
  onSubmit(values) must return a Promise; if it rejects with an ApiError,
  the server's messages are shown under the right fields.
*/
export default function ApplicationForm({ application, onSubmit, onCancel }) {
  const isEdit = Boolean(application);
  const form = useValidatedForm(toFormValues(application), applicationValidators);
  const [submitting, setSubmitting] = useState(false);
  const [bannerMessage, setBannerMessage] = useState("");

  const range = SCORE_RANGES[form.values.language_test] ?? SCORE_RANGES.ielts;
  const motivationLength = form.values.motivation_text.trim().length;
  const activitiesLength = form.values.extracurricular_activities.trim().length;
  const gpaScale = GPA_SCALES[form.values.gpa_scale] ?? GPA_SCALES[4];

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
      const values = form.values;
      await onSubmit({
        ...values,
        full_name: values.full_name.trim(),
        nationality: values.nationality.trim(),
        passport_number: values.passport_number.replace(/\s/g, "").toUpperCase(),
        phone_number: values.phone_number.trim(),
        school_name: values.school_name.trim(),
        graduation_year: Number(values.graduation_year),
        motivation_text: values.motivation_text.trim(),
        extracurricular_activities: values.extracurricular_activities.trim(),
      });
    } catch (error) {
      const fieldErrors = getServerFieldErrors(error, SERVER_FIELDS);
      const firstField = Object.keys(fieldErrors)[0];
      if (firstField) {
        form.setFieldErrors(fieldErrors);
        formElement.elements[firstField]?.focus();
      } else {
        setBannerMessage(error.message);
      }
      setSubmitting(false);
    }
    // On success the parent closes the form, so we do not touch state here
  }

  const fieldProps = (name) => ({
    name,
    value: form.values[name],
    onChange: form.handleChange,
    onBlur: form.handleBlur,
    error: form.errors[name],
  });

  return (
    <Card as="section" className="app-form-card" aria-labelledby="app-form-title">
      <h2 id="app-form-title">{isEdit ? "Edit your application" : "Create your application"}</h2>
      <p className="muted">
        You only need one application. Fill it in once, then send it to as many universities as
        you like.
      </p>

      <form className="app-form" onSubmit={handleSubmit} noValidate>
        {bannerMessage && (
          <div className="banner banner-error" role="alert">
            <Icon name="error" />
            <span>{bannerMessage}</span>
          </div>
        )}

        <fieldset className="app-form-group">
          <legend>
            <span className="app-form-step">1</span> Personal details
          </legend>
          <div className="app-form-grid">
            <TextField label="Full name" autoComplete="name" required {...fieldProps("full_name")} />
            <TextField
              label="Nationality"
              autoComplete="country-name"
              placeholder="e.g. Afghan"
              required
              {...fieldProps("nationality")}
            />
            <TextField
              label="Date of birth"
              type="date"
              max={maxBirthDate()}
              required
              {...fieldProps("date_of_birth")}
            />
            <TextField
              label="Passport number"
              autoComplete="off"
              autoCapitalize="characters"
              placeholder="e.g. N12345678"
              required
              {...fieldProps("passport_number")}
            />
            <TextField
              label="Phone number"
              type="tel"
              autoComplete="tel"
              inputMode="tel"
              placeholder="+7 701 123 4567"
              required
              {...fieldProps("phone_number")}
            />
          </div>
        </fieldset>

        <fieldset className="app-form-group">
          <legend>
            <span className="app-form-step">2</span> Education
          </legend>
          <div className="app-form-grid">
            <TextField
              as="select"
              label="Education level"
              placeholder="Choose..."
              required
              {...fieldProps("education_level")}
            >
              <option value="high_school">High school</option>
              <option value="bachelor">Bachelor</option>
              <option value="other">Other</option>
            </TextField>
            <TextField
              label="School or university name"
              autoComplete="organization"
              required
              {...fieldProps("school_name")}
            />
            <TextField
              label="Graduation year"
              type="number"
              inputMode="numeric"
              min="1950"
              max={maxGraduationYear()}
              placeholder="e.g. 2025"
              required
              {...fieldProps("graduation_year")}
            />
            <div className="app-form-pair">
              <TextField
                label="GPA"
                type="number"
                inputMode="decimal"
                min="0"
                max={form.values.gpa_scale}
                step={gpaScale.step}
                helper={gpaScale.hint}
                required
                {...fieldProps("gpa")}
              />
              <TextField as="select" label="Scale" required {...fieldProps("gpa_scale")}>
                {Object.entries(GPA_SCALES).map(([value, scale]) => (
                  <option key={value} value={value}>
                    {scale.label}
                  </option>
                ))}
              </TextField>
            </div>
          </div>
        </fieldset>

        <fieldset className="app-form-group">
          <legend>
            <span className="app-form-step">3</span> Language test
          </legend>
          <div className="app-form-grid">
            <TextField as="select" label="Test" required {...fieldProps("language_test")}>
              <option value="ielts">IELTS</option>
              <option value="toefl">TOEFL</option>
            </TextField>
            <TextField
              label="Score"
              type="number"
              inputMode="decimal"
              min={range.min}
              max={range.max}
              step={range.step}
              helper={range.hint}
              required
              {...fieldProps("language_score")}
            />
          </div>
        </fieldset>

        <fieldset className="app-form-group">
          <legend>
            <span className="app-form-step">4</span> About you
          </legend>
          <div className="app-form-stack">
            <TextField
              as="textarea"
              label="Why do you want to study in Kazakhstan?"
              rows={6}
              required
              helper={`${motivationLength} characters (at least ${MOTIVATION_MIN})`}
              {...fieldProps("motivation_text")}
            />
            <TextField
              as="textarea"
              label="Extracurricular activities (optional)"
              rows={4}
              placeholder="Clubs, sports, volunteering, olympiads, projects..."
              helper={`${activitiesLength} / ${ACTIVITIES_MAX} characters`}
              {...fieldProps("extracurricular_activities")}
            />
          </div>
        </fieldset>

        <div className="form-actions">
          <Button variant="text" onClick={onCancel} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" loading={submitting}>
            {isEdit ? "Save changes" : "Create application"}
          </Button>
        </div>
      </form>
    </Card>
  );
}
