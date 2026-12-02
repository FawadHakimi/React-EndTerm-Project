import { useState } from "react";
import useDebounce from "../../hooks/useDebounce";
import useFavorites from "../../hooks/useFavorites";
import useFetch from "../../hooks/useFetch";
import { getUniversities, getUniversity } from "../../services/universityService";
import { DEGREE_LABELS, labelFor } from "../../utils/format";
import Button from "../ui/Button";
import Card from "../ui/Card";
import Icon from "../ui/Icon";
import Select from "../ui/Select";

const MAX_PER_SEND = 50; // same limit as the API

// One chosen university, with an optional program
function SelectedRow({ item, onProgramChange, onRemove, disabled }) {
  // Programs come from the details endpoint (cached after the first time)
  const { data, loading } = useFetch(`universities/${item.university.id}`, (signal) =>
    getUniversity(item.university.id, { signal })
  );
  const programs = data?.programs ?? [];
  const selectId = `program-${item.university.id}`;

  return (
    <li className="send-row">
      <div className="send-row-info">
        <strong>{item.university.name}</strong>
        <span className="muted">{item.university.city}</span>
      </div>
      <label className="visually-hidden" htmlFor={selectId}>
        Program at {item.university.name}
      </label>
      <Select
        id={selectId}
        className="send-row-program"
        value={item.program}
        disabled={disabled || loading}
        onChange={(event) => onProgramChange(item.university.id, String(event.target.value))}
        options={[
          { value: "", label: loading ? "Loading programs..." : "Any program (optional)" },
          ...programs.map((program) => ({
            value: String(program.id),
            label: `${program.name} · ${labelFor(DEGREE_LABELS, program.degree_level)}`,
          })),
        ]}
      />
      <button
        type="button"
        className="icon-btn"
        aria-label={`Remove ${item.university.name}`}
        disabled={disabled}
        onClick={() => onRemove(item.university.id)}
      >
        <Icon name="close" />
      </button>
    </li>
  );
}

function ResultSummary({ result, nameOf, onClose }) {
  const sent = result.submissions ?? [];
  return (
    <div className="send-result" role="status">
      <Icon name={result.sent_count > 0 ? "check_circle" : "info"} size="xl" />
      <h3>{result.message}</h3>
      {sent.length > 0 && (
        <ul className="send-result-list">
          {sent.map((submission) => (
            <li key={submission.id}>
              {submission.university_name}
              {submission.program_name && <span className="muted"> · {submission.program_name}</span>}
            </li>
          ))}
        </ul>
      )}
      {result.skipped_count > 0 && (
        <p className="muted">
          Skipped (already sent): {result.skipped.map(nameOf).join(", ")}
        </p>
      )}
      {result.invalid?.length > 0 && (
        <p className="field-error">Not sent (not found): {result.invalid.map(nameOf).join(", ")}</p>
      )}
      <p className="muted">Statuses update on their own. Follow them on this page or the Dashboard.</p>
      <Button variant="primary" onClick={onClose}>
        Done
      </Button>
    </div>
  );
}

/*
  Choose universities for one application and send it to all of them.
  sentIds: universities this application was already sent to (cannot repeat).
  initialUniversityId: comes from the "Apply" button on a university page.
*/
export default function SendPanel({ application, sentIds, initialUniversityId, onSend, onClose }) {
  const { favorites } = useFavorites();
  const [selected, setSelected] = useState([]); // [{ university, program: "" }]
  const [query, setQuery] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  const isSelected = (id) => selected.some((item) => item.university.id === id);
  const canAdd = (id) => !isSelected(id) && !sentIds.has(id);

  function add(university) {
    if (!canAdd(university.id) || selected.length >= MAX_PER_SEND) return;
    setSelected((previous) => [...previous, { university, program: "" }]);
  }

  function remove(id) {
    setSelected((previous) => previous.filter((item) => item.university.id !== id));
  }

  function changeProgram(id, program) {
    setSelected((previous) =>
      previous.map((item) => (item.university.id === id ? { ...item, program } : item))
    );
  }

  // ---- The university from the "Apply" button: add it once when it loads ----
  const initial = useFetch(initialUniversityId ? `universities/${initialUniversityId}` : null, (signal) =>
    getUniversity(initialUniversityId, { signal })
  );
  const [initialHandled, setInitialHandled] = useState(false);
  if (initial.data && !initialHandled) {
    setInitialHandled(true);
    if (canAdd(initial.data.id)) setSelected((previous) => [...previous, { university: initial.data, program: "" }]);
  }
  const initialAlreadySent = initial.data && sentIds.has(initial.data.id);

  // ---- Search (debounced) ----
  const debouncedQuery = useDebounce(query.trim(), 400);
  const search = useFetch(
    debouncedQuery ? `send-search?${debouncedQuery}` : null,
    (signal) => getUniversities({ search: debouncedQuery, page_size: 6 }, { signal }),
    { keepPreviousData: true }
  );
  const searchResults = debouncedQuery ? (search.data?.results ?? []) : [];

  const favoriteSuggestions = favorites.filter((university) => canAdd(university.id));

  async function handleSend() {
    if (selected.length === 0 || sending) return;
    setSending(true);
    setError("");
    try {
      const response = await onSend(
        selected.map((item) => ({
          university: item.university.id,
          program: item.program ? Number(item.program) : null,
        }))
      );
      setResult(response);
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  }

  const nameOf = (id) => selected.find((item) => item.university.id === id)?.university.name ?? `#${id}`;

  return (
    <Card as="section" className="send-panel" aria-labelledby="send-title">
      <div className="send-head">
        <div>
          <h2 id="send-title">Send application</h2>
          <p className="muted">
            {application.full_name} · already sent to {sentIds.size}{" "}
            {sentIds.size === 1 ? "university" : "universities"}
          </p>
        </div>
        <button type="button" className="icon-btn" aria-label="Close" onClick={onClose}>
          <Icon name="close" />
        </button>
      </div>

      {result ? (
        <ResultSummary result={result} nameOf={nameOf} onClose={onClose} />
      ) : (
        <>
          {initialAlreadySent && (
            <div className="banner">
              <Icon name="info" />
              <span>This application was already sent to {initial.data.name}.</span>
            </div>
          )}

          <div className="send-pick">
            <label className="field-label" htmlFor="send-search">
              Find universities
            </label>
            <div className="list-search">
              <Icon name="search" />
              <input
                id="send-search"
                type="search"
                placeholder="Search by name or city"
                autoComplete="off"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
              {search.loading && <span className="spinner" aria-hidden="true" />}
            </div>

            {debouncedQuery && (
              <ul className="pick-list" aria-label="Search results">
                {search.error && <li className="field-error">{search.error.message}</li>}
                {!search.loading && !search.error && searchResults.length === 0 && (
                  <li className="muted">No universities found.</li>
                )}
                {searchResults.map((university) => (
                  <li key={university.id} className="pick-row">
                    <span>
                      {university.name} <span className="muted">· {university.city}</span>
                    </span>
                    {sentIds.has(university.id) ? (
                      <span className="tag">Already sent</span>
                    ) : isSelected(university.id) ? (
                      <span className="tag tag-feature">Added</span>
                    ) : (
                      <Button variant="text" icon="add" onClick={() => add(university)}>
                        Add
                      </Button>
                    )}
                  </li>
                ))}
              </ul>
            )}

            {favoriteSuggestions.length > 0 && (
              <div className="pick-favorites">
                <span className="field-label">From your favorites</span>
                <div className="chips">
                  {favoriteSuggestions.map((university) => (
                    <button
                      key={university.id}
                      type="button"
                      className="chip"
                      onClick={() => add(university)}
                    >
                      <Icon name="add" />
                      {university.name}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="send-selected">
            <h3>
              Selected ({selected.length}/{MAX_PER_SEND})
            </h3>
            {selected.length === 0 ? (
              <p className="muted">Add at least one university.</p>
            ) : (
              <ul className="send-rows">
                {selected.map((item) => (
                  <SelectedRow
                    key={item.university.id}
                    item={item}
                    disabled={sending}
                    onProgramChange={changeProgram}
                    onRemove={remove}
                  />
                ))}
              </ul>
            )}
          </div>

          {error && (
            <div className="banner banner-error" role="alert">
              <Icon name="error" />
              <span>{error}</span>
            </div>
          )}

          <div className="form-actions">
            <Button variant="text" onClick={onClose} disabled={sending}>
              Cancel
            </Button>
            <Button
              variant="primary"
              icon="send"
              loading={sending}
              disabled={selected.length === 0}
              onClick={handleSend}
            >
              {selected.length > 0
                ? `Send to ${selected.length} ${selected.length === 1 ? "university" : "universities"}`
                : "Send"}
            </Button>
          </div>
        </>
      )}
    </Card>
  );
}
