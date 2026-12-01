import TextField from "../ui/TextField";
import { DEGREE_LABELS, labelFor, UNIVERSITY_TYPE_LABELS } from "../../utils/format";

// A tuition box sends its value when you leave it or press Enter,
// not on every key (that would start a request per digit).
function TuitionField({ label, name, value, onCommit }) {
  function commit(event) {
    const next = event.target.value.trim();
    if (next !== value) onCommit(name, next);
  }

  return (
    <TextField
      // A new key when the URL value changes resets the box (e.g. "Clear all")
      key={value}
      label={label}
      name={name}
      type="number"
      inputMode="numeric"
      min="0"
      step="100"
      placeholder="USD"
      defaultValue={value}
      onBlur={commit}
      onKeyDown={(event) => {
        if (event.key === "Enter") commit(event);
      }}
    />
  );
}

function CheckboxFilter({ label, name, checked, onChange }) {
  return (
    <label className="check">
      <input
        type="checkbox"
        name={name}
        checked={checked}
        onChange={(event) => onChange(name, event.target.checked ? "true" : "")}
      />
      <span>{label}</span>
    </label>
  );
}

// options = { cities, types, languages, degree_levels } from /api/filter-options/
export default function UniversityFilters({ filters, options, onChange }) {
  const cities = options?.cities ?? [];
  const types = options?.types ?? Object.keys(UNIVERSITY_TYPE_LABELS);
  const languages = options?.languages ?? [];
  const degreeLevels = options?.degree_levels ?? Object.keys(DEGREE_LABELS);

  const handleSelect = (event) => onChange(event.target.name, event.target.value);

  return (
    <div className="filters">
      <TextField as="select" label="City" name="city" value={filters.city} onChange={handleSelect}>
        <option value="">All cities</option>
        {/* Keep a value from the URL even if it is not in the list */}
        {filters.city && !cities.includes(filters.city) && (
          <option value={filters.city}>{filters.city}</option>
        )}
        {cities.map((city) => (
          <option key={city} value={city}>
            {city}
          </option>
        ))}
      </TextField>

      <TextField as="select" label="Type" name="type" value={filters.type} onChange={handleSelect}>
        <option value="">All types</option>
        {types.map((type) => (
          <option key={type} value={type}>
            {labelFor(UNIVERSITY_TYPE_LABELS, type)}
          </option>
        ))}
      </TextField>

      <TextField
        as="select"
        label="Language"
        name="language"
        value={filters.language}
        onChange={handleSelect}
      >
        <option value="">Any language</option>
        {filters.language && !languages.includes(filters.language) && (
          <option value={filters.language}>{filters.language}</option>
        )}
        {languages.map((language) => (
          <option key={language} value={language}>
            {language}
          </option>
        ))}
      </TextField>

      <TextField
        as="select"
        label="Degree"
        name="degree_level"
        value={filters.degree_level}
        onChange={handleSelect}
      >
        <option value="">Any degree</option>
        {degreeLevels.map((level) => (
          <option key={level} value={level}>
            {labelFor(DEGREE_LABELS, level)}
          </option>
        ))}
      </TextField>

      <fieldset className="filters-range">
        <legend className="field-label">Tuition per year</legend>
        <TuitionField
          label="Min"
          name="min_tuition"
          value={filters.min_tuition}
          onCommit={onChange}
        />
        <TuitionField
          label="Max"
          name="max_tuition"
          value={filters.max_tuition}
          onCommit={onChange}
        />
      </fieldset>

      <fieldset className="filters-checks">
        <legend className="field-label">Campus</legend>
        <CheckboxFilter
          label="Has dormitory"
          name="has_dormitory"
          checked={filters.has_dormitory === "true"}
          onChange={onChange}
        />
        <CheckboxFilter
          label="Offers scholarships"
          name="has_scholarship"
          checked={filters.has_scholarship === "true"}
          onChange={onChange}
        />
      </fieldset>
    </div>
  );
}
