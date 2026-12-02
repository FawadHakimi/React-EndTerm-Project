import { useEffect, useId, useRef, useState } from "react";
import useDismiss from "../../hooks/useDismiss";
import Icon from "./Icon";
import Select from "./Select";

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const WEEKDAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
const POPUP_HEIGHT = 380;

// "YYYY-MM-DD" <-> { y, m (0-11), d }. Plain numbers, so time zones never shift a day.
function parse(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value || "");
  if (!match) return null;
  return { y: Number(match[1]), m: Number(match[2]) - 1, d: Number(match[3]) };
}

function toValue({ y, m, d }) {
  return `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

function daysIn(y, m) {
  return new Date(y, m + 1, 0).getDate();
}

// Move a date by some days (works across months and years)
function addDays(date, days) {
  const next = new Date(date.y, date.m, date.d + days);
  return { y: next.getFullYear(), m: next.getMonth(), d: next.getDate() };
}

// Same day number in another month (31 Jan + 1 month = 28/29 Feb)
function addMonths(date, months) {
  const first = new Date(date.y, date.m + months, 1);
  const y = first.getFullYear();
  const m = first.getMonth();
  return { y, m, d: Math.min(date.d, daysIn(y, m)) };
}

function compare(a, b) {
  return toValue(a).localeCompare(toValue(b));
}

function clamp(date, min, max) {
  if (min && compare(date, min) < 0) return min;
  if (max && compare(date, max) > 0) return max;
  return date;
}

function getToday() {
  const now = new Date();
  return { y: now.getFullYear(), m: now.getMonth(), d: now.getDate() };
}

function formatLong({ y, m, d }) {
  return `${d} ${MONTHS[m]} ${y}`;
}

/*
  The app's date field: a button that opens a small rounded calendar.
  Month and year are picked from dropdowns, so a birth date is two clicks away.

  value is "YYYY-MM-DD" (or ""). onChange / onBlur get { target: { name, value } }
  like a native input. min / max are "YYYY-MM-DD" too.

  Keyboard: arrows move by day / week, Page Up / Page Down by month,
  Home / End to the start / end of the week, Enter picks, Escape closes.
*/
export default function DatePicker({
  id,
  name,
  value,
  onChange,
  onBlur,
  min,
  max,
  placeholder = "Select a date",
  disabled = false,
  "aria-describedby": describedBy,
  "aria-invalid": invalid,
  "aria-required": required,
}) {
  const autoId = useId();
  const buttonId = id ?? autoId;
  const dialogId = `${buttonId}-calendar`;

  const selected = parse(value);
  const minDate = parse(min);
  const maxDate = parse(max);
  // Read the clock once, when the field appears
  const [today] = useState(getToday);

  const [open, setOpen] = useState(false);
  const [focused, setFocused] = useState(() => clamp(selected ?? today, minDate, maxDate));
  const [placeUp, setPlaceUp] = useState(false);

  const rootRef = useRef(null);
  const buttonRef = useRef(null);
  const gridRef = useRef(null);
  const moveFocus = useRef(false);

  useDismiss(rootRef, open, () => setOpen(false));

  // After a keyboard move, put the browser focus on the new day button
  useEffect(() => {
    if (!open || !moveFocus.current) return;
    moveFocus.current = false;
    gridRef.current?.querySelector('[tabindex="0"]')?.focus();
  }, [open, focused]);

  const minYear = minDate?.y ?? today.y - 100;
  const maxYear = maxDate?.y ?? today.y + 10;
  const years = [];
  for (let y = maxYear; y >= minYear; y -= 1) years.push({ value: y, label: String(y) });
  const months = MONTHS.map((label, index) => ({ value: index, label }));

  function isDisabled(date) {
    return (minDate && compare(date, minDate) < 0) || (maxDate && compare(date, maxDate) > 0);
  }

  // With no date yet, start a few years before the latest allowed date
  // (for a birth date: around 18 years ago, not the last allowed month)
  function startOfView() {
    const latest = maxDate ?? today;
    return { y: latest.y - 4, m: 0, d: 1 };
  }

  function openCalendar() {
    const rect = buttonRef.current.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom;
    // Open upwards only when it fits above (below the sticky top bar)
    setPlaceUp(spaceBelow < POPUP_HEIGHT + 16 && rect.top > POPUP_HEIGHT + 80);
    setFocused(clamp(selected ?? startOfView(), minDate, maxDate));
    moveFocus.current = true;
    setOpen(true);
  }

  function closeCalendar() {
    setOpen(false);
    buttonRef.current?.focus();
  }

  function pick(date) {
    if (isDisabled(date)) return;
    const next = toValue(date);
    if (next !== value) onChange?.({ target: { name, value: next } });
    closeCalendar();
  }

  function goTo(date, { focus = false } = {}) {
    moveFocus.current = focus;
    setFocused(clamp(date, minDate, maxDate));
  }

  function handleGridKeyDown(event) {
    const moves = {
      ArrowLeft: () => addDays(focused, -1),
      ArrowRight: () => addDays(focused, 1),
      ArrowUp: () => addDays(focused, -7),
      ArrowDown: () => addDays(focused, 7),
      PageUp: () => addMonths(focused, event.shiftKey ? -12 : -1),
      PageDown: () => addMonths(focused, event.shiftKey ? 12 : 1),
      Home: () => addDays(focused, -((new Date(focused.y, focused.m, focused.d).getDay() + 6) % 7)),
      End: () => addDays(focused, 6 - ((new Date(focused.y, focused.m, focused.d).getDay() + 6) % 7)),
    };
    if (moves[event.key]) {
      event.preventDefault();
      goTo(moves[event.key](), { focus: true });
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      pick(focused);
    }
  }

  function handleKeyDown(event) {
    if (event.key === "Escape" && open) {
      event.preventDefault();
      closeCalendar();
    }
  }

  function handleBlur(event) {
    if (rootRef.current?.contains(event.relatedTarget)) return;
    setOpen(false);
    onBlur?.({ target: { name, value: value ?? "" } });
  }

  // The 6-week grid of the month on screen (Monday first)
  const firstWeekday = (new Date(focused.y, focused.m, 1).getDay() + 6) % 7;
  const cells = [];
  for (let i = 0; i < firstWeekday; i += 1) cells.push(null);
  for (let d = 1; d <= daysIn(focused.y, focused.m); d += 1) cells.push({ y: focused.y, m: focused.m, d });
  while (cells.length % 7 !== 0) cells.push(null);

  const prevMonth = addMonths({ ...focused, d: 1 }, -1);
  const nextMonth = addMonths({ ...focused, d: 1 }, 1);
  const canGoBack = !minDate || compare({ ...prevMonth, d: daysIn(prevMonth.y, prevMonth.m) }, minDate) >= 0;
  const canGoForward = !maxDate || compare(nextMonth, maxDate) <= 0;

  return (
    <div className="datepicker" ref={rootRef} onBlur={handleBlur} onKeyDown={handleKeyDown}>
      <button
        ref={buttonRef}
        id={buttonId}
        // name lets form code find the field (e.g. to focus the first error)
        name={name}
        type="button"
        className="field-input select-trigger"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={dialogId}
        aria-describedby={describedBy}
        aria-invalid={invalid}
        aria-required={required}
        disabled={disabled}
        onClick={() => (open ? closeCalendar() : openCalendar())}
      >
        <span className={selected ? "select-value" : "select-value is-placeholder"}>
          {selected ? formatLong(selected) : placeholder}
        </span>
        <Icon name="calendar_month" className="select-arrow" />
      </button>

      {open && (
        <div
          id={dialogId}
          role="dialog"
          aria-modal="false"
          aria-label="Choose a date"
          className={placeUp ? "calendar is-up" : "calendar"}
        >
          <div className="calendar-head">
            <button
              type="button"
              className="icon-btn"
              aria-label="Previous month"
              disabled={!canGoBack}
              onClick={() => goTo(addMonths(focused, -1))}
            >
              <Icon name="chevron_left" />
            </button>
            <Select
              className="calendar-month"
              aria-label="Month"
              value={focused.m}
              options={months}
              onChange={(event) => goTo({ ...focused, m: Number(event.target.value), d: Math.min(focused.d, daysIn(focused.y, Number(event.target.value))) })}
            />
            <Select
              className="calendar-year"
              aria-label="Year"
              value={focused.y}
              options={years}
              onChange={(event) => goTo({ ...focused, y: Number(event.target.value), d: Math.min(focused.d, daysIn(Number(event.target.value), focused.m)) })}
            />
            <button
              type="button"
              className="icon-btn"
              aria-label="Next month"
              disabled={!canGoForward}
              onClick={() => goTo(addMonths(focused, 1))}
            >
              <Icon name="chevron_right" />
            </button>
          </div>

          <div className="calendar-grid" role="grid" ref={gridRef} onKeyDown={handleGridKeyDown}>
            <div className="calendar-row" role="row">
              {WEEKDAYS.map((day) => (
                <span key={day} className="calendar-weekday" role="columnheader">
                  {day}
                </span>
              ))}
            </div>
            {Array.from({ length: cells.length / 7 }, (_, week) => (
              <div className="calendar-row" role="row" key={week}>
                {cells.slice(week * 7, week * 7 + 7).map((date, index) =>
                  date ? (
                    <span role="gridcell" key={date.d}>
                      <button
                        type="button"
                        className="calendar-day"
                        tabIndex={date.d === focused.d ? 0 : -1}
                        aria-label={formatLong(date)}
                        aria-pressed={selected ? compare(date, selected) === 0 : false}
                        aria-current={compare(date, today) === 0 ? "date" : undefined}
                        disabled={isDisabled(date)}
                        onClick={() => pick(date)}
                      >
                        {date.d}
                      </button>
                    </span>
                  ) : (
                    <span role="gridcell" key={`empty-${index}`} />
                  )
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
