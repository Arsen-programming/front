import { useEffect, useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";

import { api } from "./api";
import Layout from "./components/Layout";
import AdminPage from "./pages/AdminPage";
import AuthPage from "./pages/AuthPage";
import BookingsPage from "./pages/BookingsPage";
import HotelsPage from "./pages/HotelsPage";
import { translations } from "./i18n";

export default function App() {
  const [user, setUser] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [lang, setLang] = useState(() => localStorage.getItem("lang") || "ru");
  const [theme, setTheme] = useState(() => localStorage.getItem("theme") || "light");
  const [loading, setLoading] = useState(true);

  const t = translations[lang];

  async function refreshSession() {
    try {
      const data = await api("/auth/me");
      setUser(data.user);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }

  async function refreshBookings() {
    if (!user) {
      setBookings([]);
      return;
    }
    try {
      const data = await api("/bookings/me");
      setBookings(data.bookings);
    } catch {
      setBookings([]);
    }
  }

  useEffect(() => {
    refreshSession();
  }, []);

  useEffect(() => {
    refreshBookings();
  }, [user]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("theme", theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem("lang", lang);
  }, [lang]);

  async function handleLogout() {
    await api("/auth/logout", { method: "POST", body: "{}" });
    setUser(null);
    setBookings([]);
  }

  if (loading) {
    return <div className="fullscreen-loader">{t.loading}</div>;
  }

  if (!user) {
    return <AuthPage onAuth={setUser} t={t} lang={lang} setLang={setLang} theme={theme} toggleTheme={() => setTheme((current) => current === "light" ? "dark" : "light")} />;
  }

  return (
    <Layout
      user={user}
      onLogout={handleLogout}
      t={t}
      lang={lang}
      setLang={setLang}
      theme={theme}
      toggleTheme={() => setTheme((current) => current === "light" ? "dark" : "light")}
    >
      <Routes>
        <Route path="/" element={<HotelsPage user={user} onRefreshBookings={refreshBookings} t={t} />} />
        <Route path="/bookings" element={<BookingsPage bookings={bookings} t={t} />} />
        <Route path="/admin" element={user.role === "admin" ? <AdminPage user={user} onRefreshBookings={refreshBookings} t={t} /> : <Navigate to="/" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}
