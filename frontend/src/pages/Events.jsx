import { useEffect, useMemo, useState } from "react";
import AppShell, { formatDate } from "../components/AppShell";
import EmptyState from "../components/EmptyState";
import { API } from "../api/api";
import { useAuth } from "../context/AuthContext";

const initialForm = {
  title: "",
  description: "",
  date: "",
  location: "",
  category: "",
  audience: "all"
};

export default function Events() {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [myEvents, setMyEvents] = useState([]);
  const [activeTab, setActiveTab] = useState("all");
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState("");
  const [message, setMessage] = useState("");

  const load = async () => {
    const [eventsRes, myRes] = await Promise.all([API.get("/events"), API.get("/events/my")]);
    setEvents(eventsRes.data || []);
    setMyEvents(myRes.data || []);
  };

  useEffect(() => {
    load();
  }, []);

  const registeredIds = useMemo(() => new Set(myEvents.map((item) => item._id)), [myEvents]);

  const filteredEvents = useMemo(() => {
    if (activeTab === "my") return myEvents;
    if (activeTab === "upcoming") return events.filter((item) => new Date(item.date) >= new Date());
    return events;
  }, [activeTab, events, myEvents]);

  const handleRegister = async (eventId) => {
    await API.post("/events/register", { eventId });
    await load();
  };

  const resetForm = () => {
    setForm(initialForm);
    setEditingId("");
  };

  const handleCreateOrUpdate = async (event) => {
    event.preventDefault();
    setMessage("");

    if (editingId) {
      await API.put(`/events/${editingId}`, form);
      setMessage("Event updated successfully.");
    } else {
      await API.post("/events", form);
      setMessage("Event created successfully.");
    }

    resetForm();
    await load();
  };

  const handleEdit = (item) => {
    setEditingId(item._id);
    setForm({
      title: item.title || "",
      description: item.description || "",
      date: item.date ? new Date(item.date).toISOString().slice(0, 16) : "",
      location: item.location || "",
      category: item.category || "",
      audience: item.audience || "all"
    });
  };

  const handleDelete = async (id) => {
    await API.delete(`/events/${id}`);
    if (editingId === id) {
      resetForm();
    }
    await load();
  };

  return (
    <AppShell title={user?.role === "admin" ? "Manage Events" : "Events"} subtitle={user?.role === "admin" ? "Create, edit, and manage alumni events." : "Discover and register for upcoming events."}>
      {user?.role === "admin" ? (
        <>
          <section className="panel">
            <div className="panel-head">
              <h2>{editingId ? "Edit Event" : "Create Event"}</h2>
              {editingId ? <button type="button" className="text-button" onClick={resetForm}>Cancel edit</button> : null}
            </div>
            {message ? <div className="form-alert success">{message}</div> : null}
            <form className="form-grid" onSubmit={handleCreateOrUpdate}>
              <label className="field"><span>Title</span><input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required /></label>
              <label className="field"><span>Date</span><input type="datetime-local" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required /></label>
              <label className="field"><span>Location</span><input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} /></label>
              <label className="field"><span>Category</span><input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} /></label>
              <label className="field form-grid-span"><span>Description</span><textarea rows="4" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required /></label>
              <label className="field"><span>Audience</span><select value={form.audience} onChange={(e) => setForm({ ...form, audience: e.target.value })}><option value="all">All</option><option value="alumni">Alumni</option><option value="student">Student</option></select></label>
              <button type="submit" className="primary-button">{editingId ? "Update Event" : "Create Event"}</button>
            </form>
          </section>

          <section className="panel">
            <div className="panel-head"><h2>Created Events</h2></div>
            {events.length ? (
              <div className="list-stack">
                {events.map((item) => (
                  <div key={item._id} className="list-card admin-list-card">
                    <div>
                      <strong>{item.title}</strong>
                      <span>{formatDate(item.date)} | {item.location || "Campus / Online"} | {item.registrationsCount} registrations</span>
                    </div>
                    <div className="inline-actions">
                      <span className="tag">{item.audience}</span>
                      <button type="button" className="secondary-button small-button" onClick={() => handleEdit(item)}>Edit</button>
                      <button type="button" className="ghost-danger-button small-button" onClick={() => handleDelete(item._id)}>Delete</button>
                    </div>
                  </div>
                ))}
              </div>
            ) : <EmptyState title="No events created yet" text="Create your first event from the form above." />}
          </section>
        </>
      ) : (
        <>
          <section className="tabs-row">
            <button type="button" className={activeTab === "all" ? "tab active" : "tab"} onClick={() => setActiveTab("all")}>All Events</button>
            <button type="button" className={activeTab === "upcoming" ? "tab active" : "tab"} onClick={() => setActiveTab("upcoming")}>Upcoming</button>
            <button type="button" className={activeTab === "my" ? "tab active" : "tab"} onClick={() => setActiveTab("my")}>My Registrations</button>
          </section>

          <section className="card-grid">
            {filteredEvents.length ? filteredEvents.map((item) => (
              <article key={item._id || item.registrationId} className="event-card">
                <div className="event-card-head">
                  <h3>{item.title}</h3>
                  <span className="tag">{item.category || "Event"}</span>
                </div>
                <p>{item.description}</p>
                <div className="event-meta">
                  <span>{formatDate(item.date)}</span>
                  <span>{item.location || "Campus / Online"}</span>
                </div>
                {activeTab !== "my" ? (
                  <button type="button" className="primary-button" disabled={registeredIds.has(item._id)} onClick={() => handleRegister(item._id)}>
                    {registeredIds.has(item._id) ? "Registered" : "Register"}
                  </button>
                ) : <div className="tag success-tag">Registered</div>}
              </article>
            )) : <EmptyState title="No events found" text="Events will appear here when admins create them." />}
          </section>
        </>
      )}
    </AppShell>
  );
}
