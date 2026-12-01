import { useState } from "react";

// validators = { fieldName: (value, allValues) => "error message or empty" }
export default function useValidatedForm(initialValues, validators) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});

  function validateField(name, currentValues) {
    const validate = validators[name];
    return validate ? validate(currentValues[name], currentValues) : "";
  }

  function handleChange(event) {
    const { name, value } = event.target;
    const nextValues = { ...values, [name]: value };
    setValues(nextValues);

    // Live validation only for fields that already show an error
    const nextErrors = {};
    for (const field of Object.keys(errors)) {
      nextErrors[field] = errors[field] ? validateField(field, nextValues) : "";
    }
    setErrors(nextErrors);
  }

  function handleBlur(event) {
    const { name } = event.target;
    setErrors((previous) => ({ ...previous, [name]: validateField(name, values) }));
  }

  function validateAll() {
    const nextErrors = {};
    let firstInvalid = null;

    for (const name of Object.keys(validators)) {
      nextErrors[name] = validateField(name, values);
      if (nextErrors[name] && !firstInvalid) firstInvalid = name;
    }

    setErrors(nextErrors);
    return { isValid: !firstInvalid, firstInvalid };
  }

  function setFieldErrors(newErrors) {
    setErrors((previous) => ({ ...previous, ...newErrors }));
  }

  return { values, errors, handleChange, handleBlur, validateAll, setFieldErrors };
}