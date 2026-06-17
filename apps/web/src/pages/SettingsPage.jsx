import { useState } from "react";
import AppShell from "../components/layout/AppShell";
import { useAuth } from "../context/AuthContext";
import { apiRequest } from "../lib/api";

export default function SettingsPage() {
  const { token, user, setUser } = useAuth();

  const [profile, setProfile] = useState({ name: user?.name || "", email: user?.email || "" });
  const [password, setPassword] = useState({ currentPassword: "", newPassword: "" });
  const [preferences, setPreferences] = useState(user?.notificationPreferences || {
    dailyInAppReminder: true,
    dailyEmailReminder: false,
    reminderTime: "09:00",
  });
  const [message, setMessage] = useState("");
  const [reminderQueueStatus, setReminderQueueStatus] = useState("");

  async function saveProfile(event) {
    event.preventDefault();
    const result = await apiRequest("/settings/profile", {
      method: "PATCH",
      token,
      body: profile,
    });
    setUser(result.user);
    setMessage("Profile updated");
  }

  async function savePassword(event) {
    event.preventDefault();
    await apiRequest("/settings/password", {
      method: "PATCH",
      token,
      body: password,
    });
    setPassword({ currentPassword: "", newPassword: "" });
    setMessage("Password updated");
  }

  async function savePreferences(event) {
    event.preventDefault();
    const result = await apiRequest("/settings/preferences", {
      method: "PATCH",
      token,
      body: preferences,
    });
    setUser(result.user);
    setMessage("Notification preferences updated");
  }

  async function triggerEmailReminder() {
    const result = await apiRequest("/reminders/daily/email", {
      method: "POST",
      token,
    });

    setReminderQueueStatus(result.queueResult.reason || "Reminder processed");
  }

  return (
    <AppShell>
      <div className="grid gap-4 lg:grid-cols-2">
        <form className="card p-4" onSubmit={saveProfile}>
          <h2 className="mb-3 text-lg font-semibold">Edit Profile</h2>
          <input
            className="input mb-3"
            value={profile.name}
            onChange={(event) => setProfile((prev) => ({ ...prev, name: event.target.value }))}
          />
          <input
            className="input mb-3"
            type="email"
            value={profile.email}
            onChange={(event) => setProfile((prev) => ({ ...prev, email: event.target.value }))}
          />
          <button className="btn-primary" type="submit">Save Profile</button>
        </form>

        <form className="card p-4" onSubmit={savePassword}>
          <h2 className="mb-3 text-lg font-semibold">Change Password</h2>
          <input
            className="input mb-3"
            type="password"
            placeholder="Current password"
            value={password.currentPassword}
            onChange={(event) => setPassword((prev) => ({ ...prev, currentPassword: event.target.value }))}
          />
          <input
            className="input mb-3"
            type="password"
            placeholder="New password"
            value={password.newPassword}
            onChange={(event) => setPassword((prev) => ({ ...prev, newPassword: event.target.value }))}
          />
          <button className="btn-primary" type="submit">Update Password</button>
        </form>

        <form className="card p-4 lg:col-span-2" onSubmit={savePreferences}>
          <h2 className="mb-3 text-lg font-semibold">Notifications & Reminders</h2>
          <div className="grid gap-3 md:grid-cols-3">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={preferences.dailyInAppReminder}
                onChange={(event) => setPreferences((prev) => ({ ...prev, dailyInAppReminder: event.target.checked }))}
              />
              Daily in-app reminders
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={preferences.dailyEmailReminder}
                onChange={(event) => setPreferences((prev) => ({ ...prev, dailyEmailReminder: event.target.checked }))}
              />
              Daily email reminders
            </label>
            <input
              className="input"
              type="time"
              value={preferences.reminderTime}
              onChange={(event) => setPreferences((prev) => ({ ...prev, reminderTime: event.target.value }))}
            />
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <button className="btn-primary" type="submit">Save Preferences</button>
            <button className="btn-secondary" type="button" onClick={triggerEmailReminder}>
              Send Test Email Reminder
            </button>
          </div>
          {reminderQueueStatus && <p className="mt-2 text-sm text-slate-500">{reminderQueueStatus}</p>}
        </form>

        {message && <p className="text-sm text-brand-700 dark:text-brand-300">{message}</p>}
      </div>
    </AppShell>
  );
}
