import { useEffect, useState } from "react";
import TopBar from "./TopBar";

export default function AppShell({ children }) {
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem("mindcare_dark_mode") === "true");

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
    localStorage.setItem("mindcare_dark_mode", String(darkMode));
  }, [darkMode]);

  return (
    <div className="min-h-screen px-4 py-6 md:px-8">
      <div className="mx-auto max-w-7xl">
        <TopBar darkMode={darkMode} onToggleDarkMode={() => setDarkMode((prev) => !prev)} />
        {children}
      </div>
    </div>
  );
}
