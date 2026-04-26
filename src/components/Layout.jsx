import { NavLink } from "react-router-dom";

export default function Layout({ user, onLogout, t, lang, setLang, theme, toggleTheme, children }) {
  return (
    <div className="shell">
      <header className="app-header reveal">
        <div>
          <p className="eyebrow">{t.siteTitle}</p>
          <h1>{t.heroTitle}</h1>
          <p className="hero-text">{t.heroText}</p>
        </div>
        <div className="header-tools">
          <div className="toolbar-card">
            <span>{t.language}</span>
            <div className="segmented">
              <button className={lang === "ru" ? "segment active" : "segment"} onClick={() => setLang("ru")}>RU</button>
              <button className={lang === "en" ? "segment active" : "segment"} onClick={() => setLang("en")}>EN</button>
            </div>
          </div>
          <div className="toolbar-card">
            <span>{t.theme}</span>
            <button className="ghost-button" onClick={toggleTheme}>
              {theme === "dark" ? t.switchToLight : t.switchToDark}
            </button>
          </div>
          <div className="toolbar-card user-toolbar">
            <span className="chip">{user ? `${user.name} • ${user.role}` : t.guest}</span>
            {user && (
              <button className="ghost-button" onClick={onLogout}>
                {t.logout}
              </button>
            )}
          </div>
        </div>
      </header>

      <nav className="tabs reveal delay-1">
        <NavLink to="/" end className="tab-link">{t.navHotels}</NavLink>
        <NavLink to="/bookings" className="tab-link">{t.navBookings}</NavLink>
        {user?.role === "admin" && <NavLink to="/admin" className="tab-link">{t.navAdmin}</NavLink>}
      </nav>

      <main className="reveal delay-2">{children}</main>
    </div>
  );
}
