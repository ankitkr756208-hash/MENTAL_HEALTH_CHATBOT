import { useState } from "react";

const moods = ["happy", "sad", "anxious", "calm", "stressed", "angry"];

export default function MoodCheckIn({ onSubmit }) {
  const [mood, setMood] = useState("calm");
  const [intensity, setIntensity] = useState(5);
  const [note, setNote] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    await onSubmit({ mood, intensity: Number(intensity), note });
    setNote("");
  }

  return (
    <form className="card p-4" onSubmit={handleSubmit}>
      <h2 className="mb-4 text-lg font-semibold">Daily Mood Check-In</h2>
      <div className="grid gap-3 md:grid-cols-3">
        <select className="input" value={mood} onChange={(event) => setMood(event.target.value)}>
          {moods.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
        <input
          className="input"
          type="number"
          min="1"
          max="10"
          value={intensity}
          onChange={(event) => setIntensity(event.target.value)}
          placeholder="Intensity 1-10"
        />
        <button className="btn-primary" type="submit">
          Save Check-In
        </button>
      </div>
      <textarea
        className="input mt-3 min-h-24"
        placeholder="Add a short note (optional)"
        value={note}
        onChange={(event) => setNote(event.target.value)}
      />
    </form>
  );
}
