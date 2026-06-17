import { useEffect, useMemo, useState } from "react";
import AppShell from "../components/layout/AppShell";
import { apiRequest } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import LoadingSpinner from "../components/common/LoadingSpinner";

export default function DashboardPage() {
  const { token } = useAuth();
  const [data, setData] = useState(null);
  const [reminder, setReminder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadSummary() {
      try {
        const [summary, reminderResult] = await Promise.all([
          apiRequest("/dashboard/summary", { token }),
          apiRequest("/reminders/daily", { token }),
        ]);
        setData(summary);
        setReminder(reminderResult.reminder);
      } finally {
        setLoading(false);
      }
    }

    loadSummary();
  }, [token]);

  const groupedDates = useMemo(() => Object.entries(data?.groupedHistory || {}), [data]);

  return (
    <AppShell>
      {loading ? (
        <LoadingSpinner label="Loading dashboard..." />
      ) : (
        <div className="grid gap-5 lg:grid-cols-3">
          <div className="card p-5">
            <h3 className="text-sm text-slate-500">Total conversations</h3>
            <p className="mt-2 text-3xl font-bold">{data.metrics.totalConversations}</p>
          </div>
          <div className="card p-5">
            <h3 className="text-sm text-slate-500">Mood check-ins (30 days)</h3>
            <p className="mt-2 text-3xl font-bold">{data.metrics.totalMoodCheckIns}</p>
          </div>
          <div className="card p-5">
            <h3 className="text-sm text-slate-500">Reminder status</h3>
            <p className="mt-2 text-lg font-semibold">
              Next reminder at {reminder ? new Date(reminder.nextReminderAt).toLocaleString() : "--"}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              In-app: {String(reminder?.inAppEnabled)} | Email: {String(reminder?.emailEnabled)}
            </p>
          </div>

          <div className="card p-5 lg:col-span-3">
            <h2 className="mb-3 text-lg font-semibold">Chat history by date</h2>
            <div className="space-y-4">
              {groupedDates.map(([date, conversations]) => (
                <div key={date} className="rounded-xl border border-slate-200 p-3 dark:border-slate-700">
                  <p className="mb-2 text-sm font-semibold">{date}</p>
                  <ul className="space-y-1 text-sm text-slate-600 dark:text-slate-300">
                    {conversations.map((conversation) => (
                      <li key={conversation._id}>{conversation.title}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
