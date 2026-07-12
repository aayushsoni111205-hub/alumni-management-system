import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { API } from "../api/api";
import Icon from "../components/Icon";

export default function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({ password: "", confirmPassword: "" });
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");

    if (form.password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);

    try {
      const { data } = await API.post(`/auth/reset/${token}`, {
        password: form.password
      });

      setMessage(data.message || "Password reset successful");
      setTimeout(() => navigate("/login"), 1200);
    } catch (err) {
      setError(err.response?.data?.msg || err.response?.data?.message || "Unable to reset password");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <form className="auth-card auth-card-small" onSubmit={handleSubmit}>
        <div className="auth-icon-wrap">
          <div className="auth-icon"><Icon name="profile" size={30} /></div>
        </div>
        <h1>Reset Password</h1>
        <p>Enter a new password for your account</p>

        {error ? <div className="form-alert error">{error}</div> : null}
        {message ? <div className="form-alert success">{message}</div> : null}

        <label className="field">
          <span>New Password</span>
          <input
            type="password"
            placeholder="Min. 6 characters"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            required
          />
        </label>

        <label className="field">
          <span>Confirm Password</span>
          <input
            type="password"
            placeholder="Re-enter password"
            value={form.confirmPassword}
            onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
            required
          />
        </label>

        <button type="submit" className="primary-button full-width" disabled={submitting}>
          {submitting ? "Resetting..." : "Reset Password"}
        </button>

        <Link className="back-link" to="/login">Back to Login</Link>
      </form>
    </div>
  );
}
