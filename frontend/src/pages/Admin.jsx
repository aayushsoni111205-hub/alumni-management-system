import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import * as XLSX from "xlsx";
import AppShell, { formatDate } from "../components/AppShell";
import EmptyState from "../components/EmptyState";
import { API } from "../api/api";
import Icon from "../components/Icon";
import Pagination from "../components/Pagination";

const PAGE_SIZE = 5;
const EVENTS_PAGE_SIZE = 5;
const NOTIFICATIONS_PAGE_SIZE = 5;

const MetricCard = ({ label, value, icon, tone = "blue" }) => (
  <article className="metric-card">
    <div className={`metric-icon tone-${tone}`}>
      <Icon name={icon} size={22} />
    </div>
    <div>
      <div className="metric-label">{label}</div>
      <div className="metric-value">{value ?? "—"}</div>
    </div>
  </article>
);

const shuffleRecords = (records) => {
  const next = [...records];

  for (let index = next.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [next[index], next[randomIndex]] = [next[randomIndex], next[index]];
  }

  return next;
};

export default function Admin() {
  const { section } = useParams();
  const navigate = useNavigate();
  const activeSection = section || "dashboard";

  const [overview, setOverview] = useState({});
  const [users, setUsers] = useState([]);
  const [pending, setPending] = useState([]);
  const [events, setEvents] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [filter, setFilter] = useState({ search: "", role: "all" });
  const [userPage, setUserPage] = useState(1);
  const [notificationForm, setNotificationForm] = useState({ recipients: "all", title: "", type: "info", message: "" });
  const [editingEventId, setEditingEventId] = useState("");
  const [eventForm, setEventForm] = useState({ title: "", description: "", date: "", location: "", category: "", audience: "all" });
  const [message, setMessage] = useState({ text: "", type: "success" });
  const [exportFilter, setExportFilter] = useState("first10");
  const [customExportCount, setCustomExportCount] = useState("10");
  const [eventPage, setEventPage] = useState(1);
  const [notificationPage, setNotificationPage] = useState(1);

  const setMsg = (text, type = "success") => {
    setMessage({ text, type });
    setTimeout(() => setMessage({ text: "", type: "success" }), 3500);
  };

  const load = async () => {
    const [overviewRes, usersRes, pendingRes, eventsRes] = await Promise.all([
      API.get("/reports/overview"),
      API.get("/users"),
      API.get("/users/pending"),
      API.get("/events"),
    ]);
    setOverview(overviewRes.data || {});
    setUsers(usersRes.data || []);
    setPending(pendingRes.data || []);
    setEvents(eventsRes.data || []);
    const notificationsRes = await API.get("/notifications");
    setNotifications(notificationsRes.data || []);
  };

  useEffect(() => { load(); }, []);

  const filteredUsers = useMemo(
    () => users.filter((u) => {
      const roleOk = filter.role === "all" || u.role === filter.role;
      const searchOk = `${u.name} ${u.email}`.toLowerCase().includes(filter.search.toLowerCase());
      return roleOk && searchOk;
    }),
    [filter, users]
  );

  const alumniUsers = useMemo(
    () => users.filter((user) => user.role === "alumni"),
    [users]
  );

  const getExportRows = () => {
    if (!alumniUsers.length) return [];

    if (exportFilter === "all") return alumniUsers;
    if (exportFilter === "last10") return alumniUsers.slice(-10);
    if (exportFilter === "random10") return shuffleRecords(alumniUsers).slice(0, 10);

    if (exportFilter === "custom") {
      const parsedCount = Number.parseInt(customExportCount, 10);
      const safeCount = Number.isFinite(parsedCount) ? Math.max(1, parsedCount) : 0;
      return safeCount ? alumniUsers.slice(0, safeCount) : [];
    }

    return alumniUsers.slice(0, 10);
  };

  const exportAlumniReport = () => {
    const rows = getExportRows();

    if (!rows.length) {
      setMsg("No alumni records available for export.", "error");
      return;
    }

    const worksheetData = rows.map((user, index) => ({
      "Sr No": index + 1,
      Name: user.name || "",
      Email: user.email || "",
      Role: user.role || "",
      Status: user.isBlocked ? "Blocked" : user.isApproved ? "Active" : "Pending",
      "Graduation Year": user.profile?.graduationYear || "",
      Degree: user.profile?.degree || "",
      Department: user.profile?.department || "",
      Company: user.profile?.company || "",
      "Job Title": user.profile?.jobTitle || "",
      Phone: user.profile?.phone || "",
      Location: user.profile?.location || "",
      LinkedIn: user.profile?.linkedin || "",
      Bio: user.profile?.bio || "",
      "Joined On": user.createdAt ? formatDate(user.createdAt) : ""
    }));

    const worksheet = XLSX.utils.json_to_sheet(worksheetData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Alumni Report");
    XLSX.writeFile(workbook, "alumni_report.xlsx");
    setMsg(`Exported ${rows.length} alumni record${rows.length === 1 ? "" : "s"}.`);
  };

  const totalUserPages = Math.max(1, Math.ceil(filteredUsers.length / PAGE_SIZE));
  const paginatedUsers = filteredUsers.slice((userPage - 1) * PAGE_SIZE, userPage * PAGE_SIZE);
  const totalEventPages = Math.max(1, Math.ceil(events.length / EVENTS_PAGE_SIZE));
  const paginatedEvents = events.slice((eventPage - 1) * EVENTS_PAGE_SIZE, eventPage * EVENTS_PAGE_SIZE);
  const totalNotificationPages = Math.max(1, Math.ceil(notifications.length / NOTIFICATIONS_PAGE_SIZE));
  const paginatedNotifications = notifications.slice(
    (notificationPage - 1) * NOTIFICATIONS_PAGE_SIZE,
    notificationPage * NOTIFICATIONS_PAGE_SIZE
  );

  const approve = async (id) => { await API.put(`/users/approve/${id}`); setMsg("User approved."); load(); };
  const toggleBlock = async (u) => { await API.put(`/users/block/${u._id}`, { isBlocked: !u.isBlocked }); setMsg(u.isBlocked ? "User unblocked." : "User blocked."); load(); };
  const deleteUser = async (id) => { if (!confirm("Delete this user permanently?")) return; await API.delete(`/users/${id}`); setMsg("User deleted."); load(); };

  const sendNotification = async (e) => {
    e.preventDefault();
    await API.post("/notifications", notificationForm);
    setNotificationForm({ recipients: "all", title: "", type: "info", message: "" });
    setNotificationPage(1);
    setMsg("Notification sent successfully.");
    load();
  };

  const resetEventForm = () => {
    setEditingEventId("");
    setEventForm({ title: "", description: "", date: "", location: "", category: "", audience: "all" });
  };

  const submitEvent = async (e) => {
    e.preventDefault();
    if (editingEventId) {
      await API.put(`/events/${editingEventId}`, eventForm);
      setMsg("Event updated.");
    } else {
      await API.post("/events", eventForm);
      setEventPage(1);
      setMsg("Event created.");
    }
    resetEventForm();
    load();
  };

  const editEvent = (ev) => {
    setEditingEventId(ev._id);
    setEventForm({
      title: ev.title || "",
      description: ev.description || "",
      date: ev.date ? new Date(ev.date).toISOString().slice(0, 16) : "",
      location: ev.location || "",
      category: ev.category || "",
      audience: ev.audience || "all",
    });
    navigate("/admin/events");
  };

  const deleteEvent = async (id) => {
    if (!confirm("Delete this event?")) return;
    await API.delete(`/events/${id}`);
    if (editingEventId === id) resetEventForm();
    setMsg("Event deleted.");
    load();
  };

  const sections = [
    { id: "dashboard", label: "Overview" },
    { id: "users", label: "Users" },
    { id: "approvals", label: `Approvals (${pending.length})` },
    { id: "events", label: "Events" },
    { id: "notifications", label: "Notifications" },
    { id: "reports", label: "Reports" },
  ];

  return (
    <AppShell title="Admin Panel" subtitle="Manage the alumni network and system.">
      <div className="tabs-row" style={{ marginBottom: 20 }}>
        {sections.map((s) => (
          <Link key={s.id} to={s.id === "dashboard" ? "/admin" : `/admin/${s.id}`}>
            <button className={`tab ${activeSection === s.id ? "active" : ""}`}>{s.label}</button>
          </Link>
        ))}
      </div>

      {message.text && (
        <div className={`form-alert ${message.type}`} style={{ marginBottom: 16 }}>
          {message.text}
        </div>
      )}

      {activeSection === "dashboard" && (
        <>
          <section className="metrics-grid">
            <MetricCard label="Total Users" value={overview.totalUsers || 0} icon="users" tone="blue" />
            <MetricCard label="Alumni" value={overview.totalAlumni} icon="network" tone="green" />
            <MetricCard label="Students" value={overview.totalStudents} icon="profile" tone="purple" />
            <MetricCard label="Total Events" value={overview.totalEvents} icon="events" tone="orange" />
          </section>
          <section className="metrics-grid" style={{ marginTop: 16 }}>
            <MetricCard label="Pending Approvals" value={pending.length} icon="approvals" tone="orange" />
            <MetricCard label="Event Registrations" value={overview.totalRegistrations} icon="approvals" tone="blue" />
            <MetricCard label="Stories Published" value={overview.totalStories} icon="stories" tone="green" />
            <MetricCard label="Network Connections" value={overview.totalConnections} icon="network" tone="purple" />
          </section>

          {pending.length > 0 && (
            <section className="panel" style={{ marginTop: 20 }}>
              <div className="panel-head">
                <h2>Pending Approvals</h2>
                <Link to="/admin/approvals" className="text-link">View All →</Link>
              </div>
              <div className="list-stack">
                {pending.slice(0, 4).map((u) => (
                  <div key={u._id} className="list-card">
                    <div>
                      <strong>{u.name}</strong>
                      <span>{u.email} · Registered {formatDate(u.createdAt)}</span>
                    </div>
                    <button className="primary-button small-button" onClick={() => approve(u._id)}>
                      Approve
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}
        </>
      )}

      {activeSection === "users" && (
        <section className="panel">
          <div className="panel-head">
            <h2>All Users ({filteredUsers.length})</h2>
          </div>
          <div className="filters-row" style={{ marginBottom: 16 }}>
            <input
              className="search-input"
              placeholder="Search by name or email..."
              value={filter.search}
              onChange={(e) => { setFilter((f) => ({ ...f, search: e.target.value })); setUserPage(1); }}
            />
            <select value={filter.role} onChange={(e) => { setFilter((f) => ({ ...f, role: e.target.value })); setUserPage(1); }}>
              <option value="all">All Roles</option>
              <option value="alumni">Alumni</option>
              <option value="student">Student</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Joined</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedUsers.length ? paginatedUsers.map((u) => (
                  <tr key={u._id}>
                    <td><strong>{u.name}</strong></td>
                    <td style={{ color: "var(--muted)" }}>{u.email}</td>
                    <td><span className="tag">{u.role}</span></td>
                    <td>
                      {u.isBlocked
                        ? <span className="tag" style={{ color: "var(--danger)", background: "var(--danger-light)" }}>Blocked</span>
                        : u.isApproved
                          ? <span className="tag success-tag">Active</span>
                          : <span className="tag" style={{ color: "var(--orange)", background: "var(--orange-light)" }}>Pending</span>
                      }
                    </td>
                    <td style={{ color: "var(--muted)" }}>{formatDate(u.createdAt)}</td>
                    <td>
                      <div className="inline-actions">
                        {!u.isApproved && u.role === "alumni" && (
                          <button className="primary-button small-button" onClick={() => approve(u._id)}>Approve</button>
                        )}
                        <button className="secondary-button small-button" onClick={() => toggleBlock(u)}>
                          {u.isBlocked ? "Unblock" : "Block"}
                        </button>
                        <button className="ghost-danger-button small-button" onClick={() => deleteUser(u._id)}>Delete</button>
                      </div>
                    </td>
                  </tr>
                )) : (
                  <tr><td colSpan={6} style={{ textAlign: "center", padding: 32, color: "var(--muted)" }}>No users found</td></tr>
                )}
              </tbody>
            </table>
          </div>
          <Pagination
            currentPage={userPage}
            totalPages={totalUserPages}
            onPageChange={setUserPage}
            totalItems={filteredUsers.length}
            pageSize={PAGE_SIZE}
          />
        </section>
      )}
      {activeSection === "approvals" && (
        <section className="panel">
          <div className="panel-head">
            <h2>Pending Alumni Approvals ({pending.length})</h2>
          </div>
          {pending.length ? (
            <div className="list-stack">
              {pending.map((u) => (
                <div key={u._id} className="list-card admin-list-card">
                  <div>
                    <strong>{u.name}</strong>
                    <span>{u.email}</span>
                    <span style={{ marginTop: 4, display: "block" }}>
                      Registered on {formatDate(u.createdAt)}
                    </span>
                  </div>
                  <div className="inline-actions">
                    <button className="primary-button small-button" onClick={() => approve(u._id)}>
                      <Icon name="check" size={14} />
                      Approve
                    </button>
                    <button className="ghost-danger-button small-button" onClick={() => deleteUser(u._id)}>
                      <Icon name="x" size={14} />
                      Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState title="No pending approvals" text="All alumni registrations have been reviewed." icon="approvals" />
          )}
        </section>
      )}

      {activeSection === "events" && (
        <>
          <section className="panel">
            <div className="panel-head">
              <h2>{editingEventId ? "Edit Event" : "Create New Event"}</h2>
              {editingEventId && (
                <button className="text-button" onClick={resetEventForm}>Cancel Edit</button>
              )}
            </div>
            <form className="form-grid" onSubmit={submitEvent}>
              <label className="field">
                <span>Title</span>
                <input value={eventForm.title} onChange={(e) => setEventForm((f) => ({ ...f, title: e.target.value }))} required />
              </label>
              <label className="field">
                <span>Date & Time</span>
                <input type="datetime-local" value={eventForm.date} onChange={(e) => setEventForm((f) => ({ ...f, date: e.target.value }))} required />
              </label>
              <label className="field">
                <span>Location</span>
                <input value={eventForm.location} onChange={(e) => setEventForm((f) => ({ ...f, location: e.target.value }))} placeholder="Auditorium / Online" />
              </label>
              <label className="field">
                <span>Category</span>
                <input value={eventForm.category} onChange={(e) => setEventForm((f) => ({ ...f, category: e.target.value }))} placeholder="Seminar, Workshop..." />
              </label>
              <label className="field form-grid-span">
                <span>Description</span>
                <textarea rows="3" value={eventForm.description} onChange={(e) => setEventForm((f) => ({ ...f, description: e.target.value }))} required />
              </label>
              <label className="field">
                <span>Audience</span>
                <select value={eventForm.audience} onChange={(e) => setEventForm((f) => ({ ...f, audience: e.target.value }))}>
                  <option value="all">All</option>
                  <option value="alumni">Alumni Only</option>
                  <option value="student">Students Only</option>
                </select>
              </label>
              <div className="form-grid-span event-form-actions">
                <button type="submit" className="primary-button">
                  <Icon name={editingEventId ? "edit" : "plus"} size={16} />
                  {editingEventId ? "Update Event" : "Create Event"}
                </button>
              </div>
            </form>
          </section>

          <section className="panel">
            <div className="panel-head"><h2>All Events ({events.length})</h2></div>
            {events.length ? (
              <>
              <div className="list-stack">
                {paginatedEvents.map((ev) => (
                  <div key={ev._id} className="list-card admin-list-card">
                    <div>
                      <strong>{ev.title}</strong>
                      <span>
                        {formatDate(ev.date)} · {ev.location || "TBD"} ·
                        {ev.registrationsCount || 0} registrations
                      </span>
                    </div>
                    <div className="inline-actions">
                      <span className="tag">{ev.audience}</span>
                      <button className="secondary-button small-button" onClick={() => editEvent(ev)}>
                        <Icon name="edit" size={14} />
                        Edit
                      </button>
                      <button className="ghost-danger-button small-button" onClick={() => deleteEvent(ev._id)}>
                        <Icon name="trash" size={14} />
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <Pagination
                currentPage={eventPage}
                totalPages={totalEventPages}
                onPageChange={setEventPage}
                totalItems={events.length}
                pageSize={EVENTS_PAGE_SIZE}
              />
              </>
            ) : (
              <EmptyState title="No events yet" text="Create your first event using the form above." icon="events" />
            )}
          </section>
        </>
      )}

      
      {activeSection === "notifications" && (
        <>
          <section className="panel">
            <div className="panel-head"><h2>Send Notification</h2></div>
            <form className="form-grid" onSubmit={sendNotification}>
              <label className="field">
                <span>Title</span>
                <input
                  value={notificationForm.title}
                  onChange={(e) => setNotificationForm((f) => ({ ...f, title: e.target.value }))}
                  placeholder="Notification title"
                  required
                />
              </label>
              <label className="field">
                <span>Type</span>
                <select value={notificationForm.type} onChange={(e) => setNotificationForm((f) => ({ ...f, type: e.target.value }))}>
                  <option value="info">Info</option>
                  <option value="warning">Warning</option>
                  <option value="success">Success</option>
                </select>
              </label>
              <label className="field">
                <span>Recipients</span>
                <select value={notificationForm.recipients} onChange={(e) => setNotificationForm((f) => ({ ...f, recipients: e.target.value }))}>
                  <option value="all">All Users</option>
                  <option value="alumni">Alumni Only</option>
                  <option value="student">Students Only</option>
                </select>
              </label>
              <label className="field form-grid-span">
                <span>Message</span>
                <textarea
                  rows="3"
                  value={notificationForm.message}
                  onChange={(e) => setNotificationForm((f) => ({ ...f, message: e.target.value }))}
                  placeholder="Write your announcement..."
                  required
                />
              </label>
              <div>
                <button type="submit" className="primary-button">
                  <Icon name="bell" size={16} />
                  Send Notification
                </button>
              </div>
            </form>
          </section>

          <section className="panel">
            <div className="panel-head"><h2>Inbox</h2></div>
            {notifications.length ? (
              <>
              <div className="notification-list">
                {paginatedNotifications.map((item) => (
                  <div key={item._id} className={`notification-item ${item.isRead ? "read" : ""}`}>
                    <div>
                      <strong>{item.title}</strong>
                      <p style={{ whiteSpace: "pre-line" }}>{item.message}</p>
                    </div>
                    <span className="tag">{item.type}</span>
                  </div>
                ))}
              </div>
              <Pagination
                currentPage={notificationPage}
                totalPages={totalNotificationPages}
                onPageChange={setNotificationPage}
                totalItems={notifications.length}
                pageSize={NOTIFICATIONS_PAGE_SIZE}
              />
              </>
            ) : (
              <EmptyState title="No notifications yet" text="Homepage inquiries and admin notifications will appear here." icon="bell" />
            )}
          </section>
        </>
      )}

      
      {activeSection === "reports" && (
        <section className="content-grid">
          <div className="panel panel-wide">
            <div className="panel-head">
              <h2>Platform Overview</h2>
            </div>
            <div className="form-grid" style={{ marginBottom: 20 }}>
              <label className="field">
                <span>Export Filter</span>
                <select value={exportFilter} onChange={(e) => setExportFilter(e.target.value)}>
                  <option value="first10">First 10 records</option>
                  <option value="last10">Last 10 records</option>
                  <option value="all">All records</option>
                  <option value="random10">Random 10 records</option>
                  <option value="custom">Custom input</option>
                </select>
              </label>

              {exportFilter === "custom" && (
                <label className="field">
                  <span>Custom Record Count</span>
                  <input
                    type="number"
                    min="1"
                    value={customExportCount}
                    onChange={(e) => setCustomExportCount(e.target.value)}
                    placeholder="Enter number like 5 or 20"
                  />
                </label>
              )}
            </div>
            <div style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 22, flexWrap: "wrap" }}>
              <button className="primary-button" onClick={exportAlumniReport}>
                <Icon name="reports" size={16} />
                Export XLSX
              </button>
              <span className="panel-note">
                Source: {alumniUsers.length} alumni record{alumniUsers.length === 1 ? "" : "s"} available
              </span>
            </div>
            <div className="bar-list">
              {[
                { label: "Alumni", value: overview.totalAlumni, max: overview.totalUsers },
                { label: "Students", value: overview.totalStudents, max: overview.totalUsers },
                { label: "Approved Alumni", value: overview.approvedAlumni, max: overview.totalAlumni },
              ].map((row) => (
                <div key={row.label}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.88rem", color: "var(--muted)" }}>
                    <span>{row.label}</span>
                    <strong style={{ color: "var(--text)" }}>{row.value ?? 0}</strong>
                  </div>
                  <div className="bar">
                    <i style={{ width: `${Math.min(100, ((row.value || 0) / (row.max || 1)) * 100)}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="panel">
            <div className="panel-head"><h2>Quick Stats</h2></div>
            <div className="stats-list">
              {[
                ["Total Users", overview.totalUsers || 0],
                ["Total Events", overview.totalEvents],
                ["Event Registrations", overview.totalRegistrations],
                ["Success Stories", overview.totalStories],
                ["Alumni Connections", overview.totalConnections],
                ["Pending Approvals", pending.length],
              ].map(([label, val]) => (
                <div key={label} className="list-card">
                  <span>{label}</span>
                  <strong>{val ?? 0}</strong>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </AppShell>
  );
}
