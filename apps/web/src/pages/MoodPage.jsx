import { useEffect, useMemo, useState } from "react";
import { format } from "date-fns";
import AppShell from "../components/layout/AppShell";
import MoodCheckIn from "../components/mood/MoodCheckIn";
import MoodChart from "../components/mood/MoodChart";
import { apiRequest } from "../lib/api";
import { useAuth } from "../context/AuthContext";

export default function MoodPage() {
  const { token } = useAuth();
  const [moodHistory, setMoodHistory] = useState([]);

  async function loadHistory() {
    const result = await apiRequest("/moods/history", { token });
    setMoodHistory(result.moodHistory);
  }

  useEffect(() => {
    loadHistory();
  }, [token]);

  async function handleCheckIn(payload) {
    await apiRequest("/moods/check-in", {
      method: "POST",
      token,
      body: payload,
    });
    await loadHistory();
  }

  const chartData = useMemo(
    () =>
      [...moodHistory]
        .reverse()
        .map((entry) => ({
          date: format(new Date(entry.checkedInAt), "dd MMM"),
          intensity: entry.intensity,
          mood: entry.mood,
        })),
    [moodHistory]
  );

  return (
    <AppShell>
      <div className="space-y-4">
        <MoodCheckIn onSubmit={handleCheckIn} />
        <MoodChart data={chartData} />

        <div className="card p-4">
          <h3 className="mb-3 text-lg font-semibold">Recent Check-Ins</h3>
          <div className="space-y-2">
            {moodHistory.slice(0, 10).map((entry) => (
              <div key={entry._id} className="rounded-xl border border-slate-200 p-3 text-sm dark:border-slate-700">
                <p className="font-semibold capitalize">{entry.mood}</p>
                <p className="text-slate-500 dark:text-slate-400">
                  Intensity: {entry.intensity}/10, {format(new Date(entry.checkedInAt), "dd MMM yyyy, hh:mm a")}
                </p>
                {entry.note && <p className="mt-1">{entry.note}</p>}
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
