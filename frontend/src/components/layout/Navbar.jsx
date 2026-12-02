import { Link, NavLink } from "react-router-dom";
import useAuth from "../../hooks/useAuth";
import useScrolled from "../../hooks/useScrolled";
import useTheme from "../../hooks/useTheme";
import Button from "../ui/Button";
import Icon from "../ui/Icon";
import UserMenu from "./UserMenu";

const links = [
  { to: "/universities", label: "Universities" },
  { to: "/applications", label: "My application" },
  { to: "/dashboard", label: "Dashboard" },
  { to: "/about", label: "About" },
];

export default function Navbar({ isOnline = true }) {
  const scrolled = useScrolled(8);
  const { user } = useAuth();
  const { resolved, toggleTheme } = useTheme();
  const nextTheme = resolved === "dark" ? "light" : "dark";

  return (
    <header className={scrolled ? "topbar scrolled" : "topbar"}>
      <div className="container topbar-inner">
        <Link to="/" className="brand">
          <span className="brand-mark">
            <Icon name="school" filled />
          </span>
          <span>KZ Applications Hub</span>
        </Link>

        <nav className="nav-center" aria-label="Main">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} className="nav-link">
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="topbar-actions">
          {/* Online/offline indicator: icon + text, never color alone */}
          {!isOnline && (
            <span className="offline-chip" role="status" title="Offline: showing saved data">
              <Icon name="cloud_off" />
              <span className="offline-chip-label">Offline</span>
            </span>
          )}
          <Link
            to="/universities"
            className="icon-btn only-compact"
            aria-label="Search universities"
          >
            <Icon name="search" size="lg" />
          </Link>
          <button
            type="button"
            className="icon-btn"
            aria-label={`Switch to ${nextTheme} mode`}
            title={`Switch to ${nextTheme} mode`}
            onClick={toggleTheme}
          >
            <Icon name={resolved === "dark" ? "light_mode" : "dark_mode"} size="lg" />
          </button>
          <Link to="/favorites" className="icon-btn only-wide" aria-label="Favorites">
            <Icon name="favorite" size="lg" />
          </Link>

          {user ? (
            <UserMenu />
          ) : (
            <>
              <Button to="/login" variant="tonal" className="only-wide">
                Sign in
              </Button>
              <Link to="/login" className="icon-btn only-compact" aria-label="Sign in">
                <Icon name="account_circle" size="lg" />
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}