import { useState } from "react";
import useValidatedForm from "../../hooks/useValidatedForm";
import {
  applicationValidators,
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
  education_level: "",
  language_test: "ielts",
  language_score: "",
  motivation_text: "",
};

const FIELDS = Object.keys(EMPTY);
// API field names are the same as ours
const SERVER_FIELDS = Object.fromEntries(FIELDS.map((name) => [name, name]));

function toFormValues(application) {
  if (!application) return EMPTY;
  const values = {};
  for (const name of FIELDS) values[name] = application[name] == null ? "" : String(application[name]);
  return values;
}

// Today minus 14 years: the latest birth date the form allows
function maxBirthDate() {
  const date = new Date();
  date.setFullYear(date.getFullYear() - 14);
  return date.toISOString().slice(0, 10);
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
      await onSubmit({
        ...form.values,
        full_name: form.values.full_name.trim(),
        nationality: form.values.nationality.trim(),
        motivation_text: form.values.motivation_text.trim(),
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
      <h2 id="app-form-title">{isEdit ? "Edit application" : "New application"}</h2>
      <p className="muted">
        Fill this in once. You can send the same application to many universities.
      </p>

      <form className="app-form" onSubmit={handleSubmit} noValidate>
        {bannerMessage && (
          <div className="banner banner-error" role="alert">
            <Icon name="error" />
            <span>{bannerMessage}</span>
          </div>
        )}

        <fieldset className="app-form-group">
          <legend>Personal details</legend>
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
              autoComplete="bday"
              max={maxBirthDate()}
              required
              {...fieldProps("date_of_birth")}
            />
            <TextField as="select" label="Education level" required {...fieldProps("education_level")}>
              <option value="">Choose...</option>
              <option value="high_school">High school</option>
              <option value="bachelor">Bachelor</option>
              <option value="other">Other</option>
            </TextField>
          </div>
        </fieldset>

        <fieldset className="app-form-group">
          <legend>Language test</legend>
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
          <legend>Motivation</legend>
          <TextField
            as="textarea"
            label="Why do you want to study in Kazakhstan?"
            rows={6}
            required
            helper={`${motivationLength} characters (at least ${MOTIVATION_MIN})`}
            {...fieldProps("motivation_text")}
          />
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
