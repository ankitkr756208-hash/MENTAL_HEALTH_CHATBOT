import { useState } from "react";

export default function ChatComposer({ onSend, disabled }) {
  const [message, setMessage] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    const text = message.trim();
    if (!text) return;
    await onSend(text);
    setMessage("");
  }

  return (
    <form className="card mt-4 flex gap-3 p-3" onSubmit={handleSubmit}>
      <input
        className="input"
        placeholder="Share what is on your mind..."
        value={message}
        onChange={(event) => setMessage(event.target.value)}
      />
      <button className="btn-primary min-w-28" disabled={disabled} type="submit">
        Send
      </button>
    </form>
  );
}
