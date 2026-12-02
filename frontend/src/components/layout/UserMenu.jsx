import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import useAuth from "../../hooks/useAuth";
import Icon from "../ui/Icon";

export default function UserMenu() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);
  const triggerRef = useRef(null);

  // Close on outside click or Escape (only while the menu is open)
  useEffect(() => {
    if (!open) return;

    function handlePointerDown(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setOpen(false);
      }
    }
    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  function handleLogout() {
    setOpen(false);
    navigate("/");
    logout();
  }

  const displayName = user.first_name || user.email;
  const initial = displayName.charAt(0).toUpperCase();

  return (
    <div className="user-menu" ref={menuRef}>
      <button
        ref={triggerRef}
        type="button"
        className="avatar-btn"
        aria-label="Account menu"
        aria-expanded={open}
        aria-controls="user-menu-panel"
        onClick={() => setOpen(!open)}
      >
        {initial}
      </button>

      {open && (
        <div id="user-menu-panel" className="menu-panel">
          <div className="menu-header">
            <strong>{user.first_name || "Your account"}</strong>
            <span>{user.email}</span>
          </div>
          <Link to="/profile" className="menu-item" onClick={() => setOpen(false)}>
            <Icon name="person" />
            Profile
          </Link>
          <button type="button" className="menu-item" onClick={handleLogout}>
            <Icon name="logout" />
            Log out
          </button>
        </div>
      )}
    </div>
  );
}