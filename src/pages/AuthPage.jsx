import { useState } from "react";

import { api } from "../api";

export default function AuthPage({ onAuth, t, lang, setLang, theme, toggleTheme }) {
  const [error, setError] = useState("");
  const [mode, setMode] = useState("login");

  async function submit(path, body) {
    const data = await api(path, {
      method: "POST",
      body: JSON.stringify(body)
    });
    onAuth(data.user);
  }

  return (
    <section className="auth-shell">
      <div className="auth-toolbar reveal">
        <div className="toolbar-card">
          <span>{t.language}</span>
          <div className="segmented">
            <button className={lang === "ru" ? "segment active" : "segment"} onClick={() => setLang("ru")}>RU</button>
            <button className={lang === "en" ? "segment active" : "segment"} onClick={() => setLang("en")}>EN</button>
          </div>
        </div>
        <div className="toolbar-card">
          <span>{t.theme}</span>
          <button className="ghost-button auth-ghost" onClick={toggleTheme}>
            {theme === "dark" ? t.switchToLight : t.switchToDark}
          </button>
        </div>
      </div>

      <div className="auth-hero reveal">
        <p className="eyebrow">{t.authTitle}</p>
        <h1>{t.authRequiredTitle}</h1>
        <p>{t.authRequiredText}</p>
        <div className="note-list">
          <span>{t.demoAdmin}</span>
          <span>{t.demoUser}</span>
        </div>
      </div>

      <div className="auth-card reveal delay-1">
        <div className="auth-switch">
          <button className={mode === "login" ? "auth-switch-btn active" : "auth-switch-btn"} onClick={() => setMode("login")}>
            {t.loginTitle}
          </button>
          <button className={mode === "register" ? "auth-switch-btn active" : "auth-switch-btn"} onClick={() => setMode("register")}>
            {t.registerTitle}
          </button>
        </div>

        <form
          className="panel stack-form auth-form"
          onSubmit={async (event) => {
            event.preventDefault();
            setError("");
            const form = new FormData(event.currentTarget);
            try {
              if (mode === "login") {
                await submit("/auth/login", {
                  email: form.get("email"),
                  password: form.get("password")
                });
              } else {
                await submit("/auth/register", {
                  name: form.get("name"),
                  email: form.get("email"),
                  password: form.get("password")
                });
              }
            } catch (err) {
              setError(err.message);
            }
          }}
        >
          <div className="panel-header">
            <h2>{mode === "login" ? t.loginTitle : t.registerTitle}</h2>
          </div>
          {mode === "register" && <input name="name" placeholder={t.name} required />}
          <input name="email" type="email" placeholder={t.email} required />
          <input name="password" type="password" placeholder={t.password} minLength={mode === "register" ? 6 : undefined} required />
          <button className={mode === "login" ? "primary-button" : "secondary-button"} type="submit">
            {mode === "login" ? t.signIn : t.signUp}
          </button>
        </form>
      </div>

      {error && <div className="notice reveal delay-2">{error}</div>}
    </section>
  );
}
