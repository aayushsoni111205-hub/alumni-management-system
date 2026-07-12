import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { API } from "../api/api";
import AppShell from "../components/AppShell";
import Icon from "../components/Icon";

export default function ChangePassword() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (form.newPassword.length < 6) {
      setError("New password must be at least 6 characters.");
      return;
    }

    if (form.newPassword !== form.confirmPassword) {
      setError("New passwords do not match.");
      return;
    }

    setSubmitting(true);

    try {
      const { data } = await API.post("/auth/change-password", {
        currentPassword: form.currentPassword,
        newPassword: form.newPassword,
      });

      setMessage(data.message || "Password changed successfully.");
      setForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
      setTimeout(() => navigate(-1), 1500);
    } catch (err) {
      setError(
        err.response?.data?.msg ||
          err.response?.data?.message ||
          "Unable to change password. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppShell title="Change Password" subtitle="Update your account password">
      <div className="section-card" style={{ maxWidth: 480 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 24 }}>
          <div className="auth-icon" style={{ width: 44, height: 44, borderRadius: "50%", background: "var(--surface-2, #f0f4f8)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Icon name="lock" size={22} />
          </div>
          <div>
            <div style={{ fontWeight: 600, fontSize: "1rem" }}>Update Password</div>
            <div style={{ fontSize: "0.85rem", color: "var(--text-2, #64748b)" }}>
              Enter your current password and choose a new one
            </div>
          </div>
        </div>

        {error && <div className="form-alert error">{error}</div>}
        {message && <div className="form-alert success">{message}</div>}

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <label className="field">
            <span>Current Password</span>
            <input
              type="password"
              name="currentPassword"
              placeholder="Enter your current password"
              value={form.currentPassword}
              onChange={handleChange}
              required
              autoComplete="current-password"
            />
          </label>

          <label className="field">
            <span>New Password</span>
            <input
              type="password"
              name="newPassword"
              placeholder="Min. 6 characters"
              value={form.newPassword}
              onChange={handleChange}
              required
              autoComplete="new-password"
            />
          </label>

          <label className="field">
            <span>Confirm New Password</span>
            <input
              type="password"
              name="confirmPassword"
              placeholder="Re-enter new password"
              value={form.confirmPassword}
              onChange={handleChange}
              required
              autoComplete="new-password"
            />
          </label>

          <div style={{ display: "flex", gap: 12, marginTop: 8 }}>
            <button
              type="submit"
              className="primary-button"
              disabled={submitting}
              style={{ flex: 1 }}
            >
              {submitting ? "Updating..." : "Change Password"}
            </button>
            <button
              type="button"
              className="secondary-button"
              onClick={() => navigate(-1)}
              disabled={submitting}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </AppShell>
  );
}
