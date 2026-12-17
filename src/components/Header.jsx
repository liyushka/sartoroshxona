import React, { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { useApp } from "../context/AppContext";

const NAV_TEXT = {
  ru: {
    home: "Главная",
    masters: "Мастера",
    booking: "Запись",
    about: "О нас",
    contact: "Контакты",
    admin: "Админ",
  },
  uz: {
    home: "Bosh sahifa",
    masters: "Ustalar",
    booking: "Navbat",
    about: "Biz haqimizda",
    contact: "Aloqa",
    admin: "Admin",
  },
  en: {
    home: "Home",
    masters: "Masters",
    booking: "Booking",
    about: "About Us",
    contact: "Contact",
    admin: "Admin",
  },
};

export default function Header() {
  const { lang, setLang, theme, toggleTheme, favorites } = useApp();
  const [menuOpen, setMenuOpen] = useState(false);
  const txt = NAV_TEXT[lang] || NAV_TEXT.ru;
  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link to="/" className="brand-logo" onClick={closeMenu}>
          <span className="brand-mark">IB</span>
          <span>IboBarberShop</span>
        </Link>

        <nav className={`nav-links ${menuOpen ? "open" : ""}`}>
          <NavLink to="/" end className="nav-link" onClick={closeMenu}>
            {txt.home}
          </NavLink>
          <NavLink to="/masters" className="nav-link" onClick={closeMenu}>
            {txt.masters}
          </NavLink>
          <NavLink to="/booking" className="nav-link" onClick={closeMenu}>
            {txt.booking}
          </NavLink>
          <NavLink to="/about" className="nav-link" onClick={closeMenu}>
            {txt.about}
          </NavLink>
          <NavLink to="/contact" className="nav-link" onClick={closeMenu}>
            {txt.contact}
          </NavLink>
          <NavLink to="/admin" className="nav-link" onClick={closeMenu}>
            {txt.admin}
          </NavLink>
        </nav>

        <div className="header-controls">
          <div className="lang-switch" role="group" aria-label="Language">
            {["uz", "ru", "en"].map((code) => (
              <button
                key={code}
                type="button"
                className={`lang-btn ${lang === code ? "active" : ""}`}
                onClick={() => setLang(code)}
              >
                {code}
              </button>
            ))}
          </div>

          <button
            type="button"
            className="icon-btn"
            onClick={toggleTheme}
            aria-label="Theme"
          >
            {theme === "dark" ? "☀" : "🌙"}
          </button>

          <Link to="/masters?favorites=1" className="icon-btn" onClick={closeMenu}>
            ★ <span>{favorites.length}</span>
          </Link>

          <button
            type="button"
            className="mobile-menu-toggle"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="Menu"
          >
            {menuOpen ? "✕" : "☰"}
          </button>
        </div>
      </div>
    </header>
  );
}