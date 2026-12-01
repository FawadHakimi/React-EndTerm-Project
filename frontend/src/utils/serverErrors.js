// Turns the API's error body into { formFieldName: "message" }.
// fieldMap connects API field names to our form field names.
export function getServerFieldErrors(error, fieldMap) {
  const result = {};
  if (!error || !error.data || typeof error.data !== "object") return result;

  for (const [serverField, messages] of Object.entries(error.data)) {
    const field = fieldMap[serverField];
    if (!field) continue;
    result[field] = Array.isArray(messages) ? messages.join(" ") : String(messages);
  }
  return result;
}