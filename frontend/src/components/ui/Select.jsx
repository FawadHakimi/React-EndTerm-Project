import { useEffect, useId, useRef, useState } from "react";
import useDismiss from "../../hooks/useDismiss";
import Icon from "./Icon";

// Plain text of a label (labels can be JSX like "Name · Degree")
function textOf(label) {
  if (label === null || label === undefined || label === false) return "";
  if (Array.isArray(label)) return label.map(textOf).join("");
  if (typeof label === "object") return textOf(label.props?.children);
  return String(label);
}

const MENU_MAX_HEIGHT = 288;
const GAP = 6;

// Where the list goes on screen. It uses fixed position, so a scrolling parent
// (like the filters sidebar) can never cut it off. Opens upwards near the bottom.
function measure(button) {
  const rect = button.getBoundingClientRect();
  const spaceBelow = window.innerHeight - rect.bottom;
  const up = spaceBelow < MENU_MAX_HEIGHT + 16 && rect.top > spaceBelow;
  return {
    left: rect.left,
    minWidth: rect.width,
    maxWidth: Math.max(rect.width, window.innerWidth - rect.left - 12),
    maxHeight: Math.min(MENU_MAX_HEIGHT, (up ? rect.top : spaceBelow) - 16),
    ...(up ? { bottom: window.innerHeight - rect.top + GAP } : { top: rect.bottom + GAP }),
  };
}

/*
  The app's dropdown. It looks like the other fields and opens a rounded list
  instead of the browser's own list.

  options  = [{ value, label }]
  onChange / onBlur get an event-like object: { target: { name, value } },
  the same shape as a native <select>, so form code works with both.

  Keyboard (like a native select): Enter / Space / arrows open it, arrows move,
  Home / End jump, typing letters finds an option, Enter picks, Escape closes.
*/
export default function Select({
  id,
  name,
  value,
  options,
  onChange,
  onBlur,
  placeholder = "Choose...",
  disabled = false,
  className = "",
  "aria-label": ariaLabel,
  "aria-describedby": describedBy,
  "aria-invalid": invalid,
  "aria-required": required,
}) {
  const autoId = useId();
  const buttonId = id ?? autoId;
  const listId = `${buttonId}-list`;

  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [menuStyle, setMenuStyle] = useState(null);

  const rootRef = useRef(null);
  const buttonRef = useRef(null);
  const listRef = useRef(null);
  const typed = useRef({ text: "", timer: null });

  const currentValue = value ?? "";
  const selectedIndex = options.findIndex((option) => String(option.value) === String(currentValue));
  const selected = options[selectedIndex];

  useDismiss(rootRef, open, () => setOpen(false));

  // Keep the highlighted option visible while moving with the keyboard
  useEffect(() => {
    if (!open || activeIndex < 0) return;
    listRef.current?.children[activeIndex]?.scrollIntoView({ block: "nearest" });
  }, [open, activeIndex]);

  useEffect(() => () => clearTimeout(typed.current.timer), []);

  // Follow the field when the page (or a parent) scrolls or the window resizes
  useEffect(() => {
    if (!open) return;
    function follow(event) {
      if (listRef.current?.contains(event.target)) return; // scrolling the list itself
      setMenuStyle(measure(buttonRef.current));
    }
    window.addEventListener("scroll", follow, true);
    window.addEventListener("resize", follow);
    return () => {
      window.removeEventListener("scroll", follow, true);
      window.removeEventListener("resize", follow);
    };
  }, [open]);

  function openMenu(index = selectedIndex) {
    setMenuStyle(measure(buttonRef.current));
    setActiveIndex(index >= 0 ? index : 0);
    setOpen(true);
  }

  function closeMenu() {
    setOpen(false);
    buttonRef.current?.focus();
  }

  function choose(index) {
    const option = options[index];
    if (!option) return;
    if (String(option.value) !== String(currentValue)) {
      onChange?.({ target: { name, value: option.value } });
    }
    closeMenu();
  }

  // Typing letters jumps to the first option that starts with them
  function typeAhead(key) {
    clearTimeout(typed.current.timer);
    typed.current.text += key.toLowerCase();
    typed.current.timer = setTimeout(() => {
      typed.current.text = "";
    }, 600);

    const start = open ? activeIndex : selectedIndex;
    const ordered = options.map((option, index) => ({ option, index }));
    const after = [...ordered.slice(start + 1), ...ordered.slice(0, start + 1)];
    const search = typed.current.text;
    const match =
      after.find(({ option }) => textOf(option.label).toLowerCase().startsWith(search)) ??
      // Repeating one letter cycles through the options with that letter
      after.find(({ option }) => textOf(option.label).toLowerCase().startsWith(search[0]));
    if (!match) return;

    if (open) setActiveIndex(match.index);
    else openMenu(match.index);
  }

  function handleKeyDown(event) {
    const last = options.length - 1;

    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(event.key)) {
        event.preventDefault();
        openMenu();
      } else if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
        typeAhead(event.key);
      }
      return;
    }

    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        setActiveIndex((index) => Math.min(index + 1, last));
        break;
      case "ArrowUp":
        event.preventDefault();
        setActiveIndex((index) => Math.max(index - 1, 0));
        break;
      case "Home":
        event.preventDefault();
        setActiveIndex(0);
        break;
      case "End":
        event.preventDefault();
        setActiveIndex(last);
        break;
      case "Enter":
      case " ":
        event.preventDefault();
        choose(activeIndex);
        break;
      case "Escape":
        // Only close this list, not a pop-up it sits in (like the date picker)
        event.preventDefault();
        event.stopPropagation();
        closeMenu();
        break;
      case "Tab":
        setOpen(false);
        break;
      default:
        if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
          typeAhead(event.key);
        }
    }
  }

  // "Blur" for the form = focus left the whole dropdown
  function handleBlur(event) {
    if (rootRef.current?.contains(event.relatedTarget)) return;
    setOpen(false);
    onBlur?.({ target: { name, value: currentValue } });
  }

  return (
    <div className={`select ${className}`.trim()} ref={rootRef} onBlur={handleBlur}>
      <button
        ref={buttonRef}
        id={buttonId}
        // name lets form code find the field (e.g. to focus the first error)
        name={name}
        type="button"
        role="combobox"
        className="field-input select-trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={open && activeIndex >= 0 ? `${listId}-${activeIndex}` : undefined}
        aria-label={ariaLabel}
        aria-describedby={describedBy}
        aria-invalid={invalid}
        aria-required={required}
        disabled={disabled}
        onClick={() => (open ? closeMenu() : openMenu())}
        onKeyDown={handleKeyDown}
      >
        <span className={selected ? "select-value" : "select-value is-placeholder"}>
          {selected ? selected.label : placeholder}
        </span>
        <Icon name="expand_more" className="select-arrow" />
      </button>

      {open && (
        <ul
          ref={listRef}
          id={listId}
          role="listbox"
          className="select-menu"
          style={menuStyle ?? undefined}
          aria-labelledby={buttonId}
          tabIndex={-1}
        >
          {options.map((option, index) => (
            <li
              key={`${option.value}`}
              id={`${listId}-${index}`}
              role="option"
              aria-selected={index === selectedIndex}
              className={index === activeIndex ? "select-option is-active" : "select-option"}
              // Keep focus on the button so the keyboard keeps working
              onMouseDown={(event) => event.preventDefault()}
              onMouseEnter={() => setActiveIndex(index)}
              onClick={() => choose(index)}
            >
              <span>{option.label}</span>
              {index === selectedIndex && <Icon name="check" className="select-check" />}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
