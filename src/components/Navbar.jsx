import { Link, useLocation } from "react-router-dom";
import { useBookings } from "../context/BookingContext";
import { useFavourites } from "../context/FavouritesContext";
import { useTheme } from "../context/ThemeContext";
import "./Navbar.css";

function Navbar() {
  const location = useLocation();
  const { bookings } = useBookings();
  const { favourites } = useFavourites();
  const { theme, toggleTheme } = useTheme();

  const navItems = [
    { path: "/", label: "Home", icon: "🏠" },
    { path: "/bookings", label: "Bookings", icon: "🎟️" },
    { path: "/explore", label: "Explore", icon: "✨" },
    { path: "/favourites", label: "Favourites", icon: "❤️" },
  ];

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-brand">
          <span className="brand-icon">🌆</span>
          <span className="brand-text">CityPulse</span>
        </Link>

        <div className="navbar-right">
          <div className="navbar-links">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`nav-link ${
                  location.pathname === item.path ? "active" : ""
                }`}
              >
                <span className="nav-icon">{item.icon}</span>
                <span className="nav-label">{item.label}</span>
                {item.path === "/bookings" && bookings.length > 0 && (
                  <span className="booking-badge">{bookings.length}</span>
                )}
                {item.path === "/favourites" && favourites.length > 0 && (
                  <span className="booking-badge">{favourites.length}</span>
                )}
              </Link>
            ))}
          </div>

          <button className="theme-toggle" onClick={toggleTheme} title="Toggle theme">
            {theme === "dark" ? "☀️" : "🌙"}
          </button>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
