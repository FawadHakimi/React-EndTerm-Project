import { NavLink } from "react-router-dom";
import Icon from "../ui/Icon";

const items = [
  { to: "/universities", label: "Universities", icon: "school" },
  { to: "/applications", label: "Application", icon: "description" },
  { to: "/favorites", label: "Favorites", icon: "favorite" },
  { to: "/dashboard", label: "Dashboard", icon: "dashboard" },
  { to: "/about", label: "About", icon: "info" },
];

export default function BottomNav() {
  return (
    <nav className="bottom-nav" aria-label="Main (mobile)">
      {items.map((item) => (
        <NavLink key={item.to} to={item.to}>
          {({ isActive }) => (
            <>
              <span className="bottom-nav-pill">
                <Icon name={item.icon} size="lg" filled={isActive} />
              </span>
              <span>{item.label}</span>
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
}