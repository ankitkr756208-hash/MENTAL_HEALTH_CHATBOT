import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      await login(form.email, form.password);
      navigate("/dashboard");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <form className="card w-full max-w-md p-6" onSubmit={onSubmit}>
        <h1 className="mb-1 text-2xl font-bold">Welcome back</h1>
        <p className="mb-5 text-sm text-slate-500 dark:text-slate-400">Login to your MindCare workspace.</p>

        {error && <p className="mb-3 rounded-xl bg-red-100 px-3 py-2 text-sm text-red-700">{error}</p>}

        <input
          className="input mb-3"
          type="email"
          placeholder="Email"
          value={form.email}
          onChange={(event) => setForm((prev) => ({ ...prev, email: event.target.value }))}
          required
        />
        <input
          className="input mb-3"
          type="password"
          placeholder="Password"
          value={form.password}
          onChange={(event) => setForm((prev) => ({ ...prev, password: event.target.value }))}
          required
        />

        <button className="btn-primary w-full" disabled={loading} type="submit">
          {loading ? "Signing in..." : "Login"}
        </button>

        <p className="mt-4 text-sm text-slate-600 dark:text-slate-300">
          New user? <Link className="text-brand-600" to="/signup">Create account</Link>
        </p>
      </form>
    </div>
  );
}
