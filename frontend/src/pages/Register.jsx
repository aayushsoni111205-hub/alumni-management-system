import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { API } from "../api/api";
import Icon from "../components/Icon";

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "alumni",
    graduationYear: "",
    degree: "",
    company: "",
    jobTitle: "",
    studentId: ""
  });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const isStudent = useMemo(() => form.role === "student", [form.role]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");
    setError("");

    const trimmedName = form.name.trim();
    const trimmedEmail = form.email.trim();
    const trimmedStudentId = form.studentId.trim();

    if (!trimmedName) {
      setError("Name is required");
      return;
    }

    if (!trimmedEmail) {
      setError("Email is required");
      return;
    }

    if (form.password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    if (isStudent && trimmedStudentId.length < 3) {
      setError("Student ID must be at least 3 characters");
      return;
    }

    setSubmitting(true);

    try {
      const payload = {
        ...form,
        name: trimmedName,
        email: trimmedEmail,
        studentId: trimmedStudentId,
        degree: form.degree.trim(),
        company: form.company.trim(),
        jobTitle: form.jobTitle.trim()
      };

      const { data } = await API.post("/auth/register", payload);
      setMessage(data.message);
      setTimeout(() => navigate("/login"), 1000);
    } catch (err) {
      const responseData = err.response?.data;
      const validationMessage = responseData?.errors
        ?.map((item) => item.message)
        .filter(Boolean)
        .join(", ");

      setError(
        validationMessage
        || responseData?.message
        || responseData?.msg
        || "Registration failed"
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={handleSubmit}>
        <div className="auth-icon-wrap">
          <div className="auth-icon"><Icon name="users" size={30} /></div>
        </div>
        <h1>Create Account</h1>
        <p>Join our alumni network</p>

        {message ? <div className="form-alert success">{message}</div> : null}
        {error ? <div className="form-alert error">{error}</div> : null}

        <div className="form-grid">
          <label className="field">
            <span>Full Name</span>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Your Name" required />
          </label>

          <label className="field">
            <span>Email</span>
            <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="your.email@example.com" required />
          </label>

          <label className="field">
            <span>Password</span>
            <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="........" required />
          </label>

          <label className="field">
            <span>Role</span>
            <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
              <option value="alumni">Alumni</option>
              <option value="student">Student</option>
            </select>
          </label>

          {isStudent ? (
            <label className="field form-grid-span">
              <span>Student ID</span>
              <input value={form.studentId} onChange={(e) => setForm({ ...form, studentId: e.target.value })} placeholder="STU123456" required />
            </label>
          ) : (
            <>
              <label className="field">
                <span>Graduation Year</span>
                <input value={form.graduationYear} onChange={(e) => setForm({ ...form, graduationYear: e.target.value })} placeholder="2020" />
              </label>

              <label className="field">
                <span>Degree</span>
                <input value={form.degree} onChange={(e) => setForm({ ...form, degree: e.target.value })} placeholder="B.Tech/M.Tech/MBA" />
              </label>

              <label className="field">
                <span>Current Company</span>
                <input value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} placeholder="Amazon" />
              </label>

              <label className="field">
                <span>Job Title</span>
                <input value={form.jobTitle} onChange={(e) => setForm({ ...form, jobTitle: e.target.value })} placeholder="Software Engineer/Data Analyst/" />
              </label>
            </>
          )}
        </div>

        <button type="submit" className="primary-button full-width" disabled={submitting}>
          {submitting ? "Creating Account..." : "Create Account"}
        </button>

        <p className="auth-switch">
          Already have an account? <Link to="/login">Sign in here</Link>
        </p>
        <Link className="back-link" to="/">Back to Home</Link>
      </form>
    </div>
  );
}
