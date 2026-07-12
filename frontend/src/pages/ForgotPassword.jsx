import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { API } from "../api/api";
import Icon from "../components/Icon";

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");
    setSubmitting(true);

    try {
      const trimmedEmail = email.trim().toLowerCase();
      const { data } = await API.post("/auth/forgot-password", { email: trimmedEmail });
      setMessage(data.message || "If that email exists, a reset link has been sent.");
      setTimeout(() => navigate("/login"), 1500);
    } catch (err) {
      setError(err.response?.data?.msg || err.response?.data?.message || "Unable to send reset request");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <form className="auth-card auth-card-small" onSubmit={handleSubmit}>
        <div className="auth-icon-wrap">
          <div className="auth-icon"><Icon name="bell" size={30} /></div>
        </div>
        <h1>Forgot Password</h1>
        <p>Enter your email to receive a reset link</p>

        {error ? <div className="form-alert error">{error}</div> : null}
        {message ? <div className="form-alert success">{message}</div> : null}

        <label className="field">
          <span>Email Address</span>
          <input
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </label>

        <button type="submit" className="primary-button full-width" disabled={submitting}>
          {submitting ? "Sending..." : "Send Reset Link"}
        </button>

        <Link className="back-link" to="/login">Back to Login</Link>
      </form>
    </div>
  );
}
