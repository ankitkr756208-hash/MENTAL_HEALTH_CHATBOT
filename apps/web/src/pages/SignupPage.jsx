import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function SignupPage() {
  const navigate = useNavigate();
  const { signup } = useAuth();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      await signup(form.name, form.email, form.password);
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
        <h1 className="mb-1 text-2xl font-bold">Create account</h1>
        <p className="mb-5 text-sm text-slate-500 dark:text-slate-400">Start your private MindCare journey.</p>

        {error && <p className="mb-3 rounded-xl bg-red-100 px-3 py-2 text-sm text-red-700">{error}</p>}

        <input
          className="input mb-3"
          type="text"
          placeholder="Full name"
          value={form.name}
          onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
          required
        />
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
          {loading ? "Creating account..." : "Sign up"}
        </button>

        <p className="mt-4 text-sm text-slate-600 dark:text-slate-300">
          Already have an account? <Link className="text-brand-600" to="/login">Login</Link>
        </p>
      </form>
    </div>
  );
}
