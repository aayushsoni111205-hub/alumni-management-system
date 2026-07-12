import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Icon from "../components/Icon";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const user = await login(form);
      navigate(user?.role === "admin" ? "/admin" : "/dashboard");
    } catch (err) {
      setError(err.response?.data?.msg || err.response?.data?.message || "Login failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <form className="auth-card auth-card-small" onSubmit={handleSubmit}>
        <div className="auth-icon-wrap">
          <div className="auth-icon"><Icon name="logout" size={30} /></div>
        </div>
        <h1>Welcome Back</h1>
        <p>Sign in to access your account</p>

        {error ? <div className="form-alert error">{error}</div> : null}

        <label className="field">
          <span>Email</span>
          <input
            type="email"
            placeholder="your.email@example.com"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
          />
        </label>

        <label className="field">
          <span>Password</span>
          <input
            type="password"
            placeholder="........"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            required
          />
        </label>

        <button type="submit" className="primary-button full-width" disabled={submitting}>
          {submitting ? "Signing In..." : "Sign In"}
        </button>

        <Link className="auth-inline-link auth-inline-link-anchor" to="/forgot-password">
          Forgot Password?
        </Link>

        <p className="auth-switch">
          Don't have an account? <Link to="/register">Register here</Link>
        </p>
        <Link className="back-link" to="/">Back to Home</Link>
      </form>
    </div>
  );
}
