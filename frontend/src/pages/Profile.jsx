import { useEffect, useMemo, useRef, useState } from "react";
import AppShell, { formatDate } from "../components/AppShell";
import { useAuth } from "../context/AuthContext";
import { API } from "../api/api";
import Icon from "../components/Icon";

const AVATAR_MAX_DIMENSION = 640;
const AVATAR_TARGET_BYTES = 900 * 1024;

const getDataUrlSize = (dataUrl) => {
  const base64 = dataUrl.split(",")[1] || "";
  const padding = (base64.match(/=+$/) || [""])[0].length;
  return Math.max(0, (base64.length * 3) / 4 - padding);
};

const loadImage = (file) =>
  new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const image = new Image();

    image.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(image);
    };

    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Could not read the selected image."));
    };

    image.src = objectUrl;
  });

const optimizeAvatar = async (file) => {
  if (file.type === "image/svg+xml") {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (event) => resolve(event.target?.result);
      reader.onerror = () => reject(new Error("Could not read the selected image."));
      reader.readAsDataURL(file);
    });
  }

  const image = await loadImage(file);
  let width = image.naturalWidth || image.width;
  let height = image.naturalHeight || image.height;
  const maxSide = Math.max(width, height);

  if (maxSide > AVATAR_MAX_DIMENSION) {
    const scale = AVATAR_MAX_DIMENSION / maxSide;
    width = Math.max(1, Math.round(width * scale));
    height = Math.max(1, Math.round(height * scale));
  }

  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");

  if (!context) {
    throw new Error("Image processing is not supported in this browser.");
  }

  let bestDataUrl = "";

  for (let attempt = 0; attempt < 4; attempt += 1) {
    canvas.width = width;
    canvas.height = height;
    context.clearRect(0, 0, width, height);
    context.drawImage(image, 0, 0, width, height);

    for (const quality of [0.9, 0.82, 0.74, 0.66, 0.58, 0.5]) {
      const dataUrl = canvas.toDataURL("image/webp", quality);
      bestDataUrl = dataUrl;

      if (getDataUrlSize(dataUrl) <= AVATAR_TARGET_BYTES) {
        return dataUrl;
      }
    }

    width = Math.max(180, Math.round(width * 0.82));
    height = Math.max(180, Math.round(height * 0.82));
  }

  return bestDataUrl;
};

export default function Profile() {
  const { user, refreshProfile } = useAuth();
  const profile = user?.profile || {};
  const isAlumni = user?.role === "alumni";
  const fileInputRef = useRef(null);

  const [activeTab, setActiveTab] = useState("view");
  const [form, setForm] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: profile.phone || "",
    location: profile.location || "",
    graduationYear: profile.graduationYear || "",
    degree: profile.degree || "",
    department: profile.department || "",
    company: profile.company || "",
    jobTitle: profile.jobTitle || "",
    experience: profile.experience || "",
    skills: (profile.skills || []).join(", "),
    linkedin: profile.linkedin || "",
    bio: profile.bio || "",
    achievements: (profile.achievements || []).join(", "),
    studentId: profile.studentId || "",
    course: profile.course || "",
    interests: (profile.interests || []).join(", "),
  });
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState(user?.avatar || null);
  const [avatarMessage, setAvatarMessage] = useState("");

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  useEffect(() => {
    setAvatarPreview(user?.avatar || null);
  }, [user?.avatar]);

  useEffect(() => {
    if (!avatarMessage || avatarUploading || avatarMessage === "Optimizing image...") {
      return undefined;
    }

    const timeoutId = window.setTimeout(() => {
      setAvatarMessage("");
    }, 2000);

    return () => window.clearTimeout(timeoutId);
  }, [avatarMessage, avatarUploading]);

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setAvatarMessage("Please select a valid image file.");
      e.target.value = "";
      return;
    }

    setAvatarUploading(true);
    setAvatarMessage("Optimizing image...");

    try {
      const optimizedAvatar = await optimizeAvatar(file);
      setAvatarPreview(optimizedAvatar);

      await API.put("/users/me/avatar", { avatar: optimizedAvatar });
      const refreshedUser = await refreshProfile();
      setAvatarPreview(refreshedUser?.avatar || optimizedAvatar);
      setAvatarMessage("Avatar updated successfully!");
    } catch (err) {
      setAvatarMessage(err.response?.data?.message || err.message || "Avatar upload failed.");
      setAvatarPreview(user?.avatar || null);
    } finally {
      setAvatarUploading(false);
      e.target.value = "";
    }
  };

  const handleRemoveAvatar = async () => {
    setAvatarUploading(true);
    setAvatarMessage("");
    try {
      await API.put("/users/me/avatar", { avatar: null });
      await refreshProfile();
      setAvatarPreview(null);
      setAvatarMessage("Avatar removed.");
    } catch {
      setAvatarMessage("Failed to remove avatar.");
    } finally {
      setAvatarUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage("");
    try {
      await API.put("/users/me", form);
      await refreshProfile();
      setMessage("Profile updated successfully.");
      setActiveTab("view");
    } catch (err) {
      setMessage(err.response?.data?.message || "Update failed.");
    } finally {
      setSubmitting(false);
    }
  };

  const detailRows = useMemo(
    () =>
      isAlumni
        ? [
            { label: "Full Name", value: user?.name },
            { label: "Email", value: user?.email },
            { label: "Phone", value: profile.phone || "Not added" },
            { label: "Location", value: profile.location || "Not added" },
            { label: "Degree", value: profile.degree || "Not added" },
            { label: "Graduation Year", value: profile.graduationYear || "Not added" },
            { label: "Current Company", value: profile.company || "Not added" },
            { label: "Current Role", value: profile.jobTitle || "Not added" },
            { label: "Experience", value: profile.experience ? `${profile.experience} years` : "Not added" },
            { label: "Department", value: profile.department || "Not added" },
          ]
        : [
            { label: "Full Name", value: user?.name },
            { label: "Email", value: user?.email },
            { label: "Student ID", value: profile.studentId || "Not added" },
            { label: "Phone", value: profile.phone || "Not added" },
            { label: "Course", value: profile.course || "Not added" },
            { label: "Graduation Year", value: profile.graduationYear || "Not added" },
            { label: "Department", value: profile.department || "Not added" },
            { label: "Location", value: profile.location || "Not added" },
          ],
    [isAlumni, profile, user]
  );

  return (
    <AppShell
      title="My Profile"
      subtitle="Manage your personal and professional details."
    >
      
      <div className="profile-panel">
        <div className="profile-banner" />
        <div className="profile-header">
          <div className="profile-avatar-wrap">
            {avatarPreview ? (
              <img src={avatarPreview} alt={user?.name} className="profile-avatar-img" />
            ) : (
              <div className="profile-avatar">{user?.name?.charAt(0) || "U"}</div>
            )}
            <div className="avatar-upload-actions">
              <button
                type="button"
                className="secondary-button small-button"
                onClick={() => fileInputRef.current?.click()}
                disabled={avatarUploading}
              >
                <Icon name="edit" size={13} />
                {avatarUploading ? "Uploading..." : "Change Photo"}
              </button>
              {avatarPreview && (
                <button
                  type="button"
                  className="ghost-danger-button small-button"
                  onClick={handleRemoveAvatar}
                  disabled={avatarUploading}
                >
                  Remove
                </button>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                style={{ display: "none" }}
                onChange={handleAvatarChange}
              />
            </div>
            {avatarMessage && (
              <p className={`avatar-msg ${avatarMessage.includes("success") || avatarMessage.includes("removed") ? "success-text" : "error-text"}`}>
                {avatarMessage}
              </p>
            )}
          </div>
          <div>
            <h2>{user?.name}</h2>
            <p>
              {isAlumni
                ? profile.jobTitle
                  ? `${profile.jobTitle}${profile.company ? ` at ${profile.company}` : ""}`
                  : "Alumni Member"
                : profile.course || "Student Member"}
            </p>
            <div style={{ marginTop: 8, display: "flex", gap: 8, flexWrap: "wrap" }}>
              <span className={`tag ${user?.isApproved ? "success-tag" : ""}`}>
                {user?.isApproved ? "✓ Approved" : "Pending Approval"}
              </span>
              <span className="tag">{user?.role}</span>
              {isAlumni && profile.department && (
                <span className="tag">{profile.department}</span>
              )}
            </div>
          </div>
        </div>

    
        <div style={{ padding: "0 28px 0", borderBottom: "1.5px solid var(--border)" }}>
          <div className="tabs-row" style={{ marginBottom: 0 }}>
            <button
              className={`tab ${activeTab === "view" ? "active" : ""}`}
              onClick={() => setActiveTab("view")}
            >
              Profile Details
            </button>
            <button
              className={`tab ${activeTab === "edit" ? "active" : ""}`}
              onClick={() => setActiveTab("edit")}
            >
              Edit Profile
            </button>
            {isAlumni && user?.stories?.length > 0 && (
              <button
                className={`tab ${activeTab === "stories" ? "active" : ""}`}
                onClick={() => setActiveTab("stories")}
              >
                My Stories ({user.stories.length})
              </button>
            )}
          </div>
        </div>

        {activeTab === "view" && (
          <>
            <div className="profile-grid">
              {detailRows.map((row) => (
                <div key={row.label} className="profile-detail">
                  <span>{row.label}</span>
                  <strong>{row.value}</strong>
                </div>
              ))}
            </div>
            {profile.bio && (
              <div className="profile-bio">
                <span style={{ fontSize: "0.82rem", color: "var(--muted)", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.4px" }}>
                  Bio
                </span>
                <p style={{ marginTop: 8 }}>{profile.bio}</p>
              </div>
            )}
            {(profile.skills?.length > 0 || profile.interests?.length > 0) && (
              <div className="profile-bio">
                {profile.skills?.length > 0 && (
                  <div style={{ marginBottom: 16 }}>
                    <span style={{ fontSize: "0.82rem", color: "var(--muted)", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.4px" }}>
                      Skills
                    </span>
                    <div className="chip-row" style={{ marginTop: 8 }}>
                      {profile.skills.map((s) => <span key={s} className="chip">{s}</span>)}
                    </div>
                  </div>
                )}
                {profile.interests?.length > 0 && (
                  <div>
                    <span style={{ fontSize: "0.82rem", color: "var(--muted)", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.4px" }}>
                      Interests
                    </span>
                    <div className="chip-row" style={{ marginTop: 8 }}>
                      {profile.interests.map((s) => <span key={s} className="chip">{s}</span>)}
                    </div>
                  </div>
                )}
                {profile.linkedin && (
                  <div style={{ marginTop: 16 }}>
                    <a
                      href={profile.linkedin}
                      target="_blank"
                      rel="noreferrer"
                      className="secondary-button small-button"
                    >
                      <Icon name="linkedin" size={15} />
                      LinkedIn Profile
                    </a>
                  </div>
                )}
              </div>
            )}
          </>
        )}

        {activeTab === "edit" && (
          <div style={{ padding: "24px 28px" }}>
            {message && (
              <div className={`form-alert ${message.includes("success") ? "success" : "error"}`}>
                {message}
              </div>
            )}
            <form className="form-grid" onSubmit={handleSubmit}>
              <label className="field">
                <span>Full Name</span>
                <input value={form.name} onChange={set("name")} required />
              </label>
              <label className="field">
                <span>Email</span>
                <input type="email" value={form.email} onChange={set("email")} required />
              </label>
              <label className="field">
                <span>Phone</span>
                <input value={form.phone} onChange={set("phone")} placeholder="+91 9999999999" />
              </label>
              <label className="field">
                <span>Location</span>
                <input value={form.location} onChange={set("location")} placeholder="City, State" />
              </label>
              <label className="field">
                <span>Department</span>
                <input value={form.department} onChange={set("department")} placeholder="Computer Science" />
              </label>
              <label className="field">
                <span>Graduation Year</span>
                <input value={form.graduationYear} onChange={set("graduationYear")} placeholder="2020" />
              </label>

              {isAlumni ? (
                <>
                  <label className="field">
                    <span>Degree</span>
                    <input value={form.degree} onChange={set("degree")} placeholder="B.Tech/M.tech/MBA" />
                  </label>
                  <label className="field">
                    <span>Current Company</span>
                    <input value={form.company} onChange={set("company")} placeholder="Amazon" />
                  </label>
                  <label className="field">
                    <span>Job Title</span>
                    <input value={form.jobTitle} onChange={set("jobTitle")} placeholder="Software Engineer/Data Analyst/QA Tester" />
                  </label>
                  <label className="field">
                    <span>Years of Experience</span>
                    <input type="number" min="0" value={form.experience} onChange={set("experience")} placeholder="3" />
                  </label>
                  <label className="field">
                    <span>LinkedIn URL</span>
                    <input value={form.linkedin} onChange={set("linkedin")} placeholder="https://linkedin.com/in/..." />
                  </label>
                  <label className="field">
                    <span>Skills (comma-separated)</span>
                    <input value={form.skills} onChange={set("skills")} placeholder="React, Node.js, Python" />
                  </label>
                  <label className="field form-grid-span">
                    <span>Achievements (comma-separated)</span>
                    <input value={form.achievements} onChange={set("achievements")} placeholder="Best Employee 2022, Hackathon Winner..." />
                  </label>
                </>
              ) : (
                <>
                  <label className="field">
                    <span>Student ID</span>
                    <input value={form.studentId} onChange={set("studentId")} placeholder="STU2024001" />
                  </label>
                  <label className="field">
                    <span>Course</span>
                    <input value={form.course} onChange={set("course")} placeholder="B.Tech/M.tech/MBA" />
                  </label>
                  <label className="field">
                    <span>Skills (comma-separated)</span>
                    <input value={form.skills} onChange={set("skills")} placeholder="Python, Java, SQL" />
                  </label>
                  <label className="field">
                    <span>Interests (comma-separated)</span>
                    <input value={form.interests} onChange={set("interests")} placeholder="AI, Web Dev, Robotics" />
                  </label>
                </>
              )}

              <label className="field form-grid-span">
                <span>Bio</span>
                <textarea rows="3" value={form.bio} onChange={set("bio")} placeholder="Tell us about yourself..." />
              </label>

              <div className="form-grid-span" style={{ display: "flex", gap: 12 }}>
                <button type="submit" className="primary-button" disabled={submitting}>
                  {submitting ? "Saving..." : "Save Changes"}
                </button>
                <button type="button" className="secondary-button" onClick={() => setActiveTab("view")}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {activeTab === "stories" && (
          <div style={{ padding: "24px 28px" }}>
            <div className="story-list">
              {(user?.stories || []).map((story) => (
                <article key={story._id} className="story-card">
                  <h3>{story.title}</h3>
                  <p>{story.excerpt || story.content?.slice(0, 160) + "..."}</p>
                  <span className="story-meta">{formatDate(story.createdAt)}</span>
                </article>
              ))}
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
