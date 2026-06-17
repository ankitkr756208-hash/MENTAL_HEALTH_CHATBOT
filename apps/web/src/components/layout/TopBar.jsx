import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function TopBar({ darkMode, onToggleDarkMode }) {
  const { pathname } = useLocation();
  const { user, logout } = useAuth();

  const links = [
    { to: "/dashboard", label: "Dashboard" },
    { to: "/chat", label: "Chat" },
    { to: "/mood", label: "Mood" },
    { to: "/settings", label: "Settings" },
  ];

  return (
    <header className="card mb-6 flex flex-wrap items-center justify-between gap-4 px-5 py-4">
      <div>
        <h1 className="text-lg font-semibold">MindCare AI</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">Welcome back, {user?.name}</p>
      </div>

      <nav className="flex flex-wrap items-center gap-2">
        {links.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
              pathname === item.to
                ? "bg-brand-600 text-white"
                : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            }`}
          >
            {item.label}
          </Link>
        ))}
      </nav>

      <div className="flex items-center gap-2">
        <button className="btn-secondary" onClick={onToggleDarkMode} type="button">
          {darkMode ? "Light" : "Dark"} Mode
        </button>
        <button className="btn-secondary" onClick={logout} type="button">
          Logout
        </button>
      </div>
    </header>
  );
}
