import { useEffect, useMemo, useState } from "react";
import AppShell, { formatDate } from "../components/AppShell";
import EmptyState from "../components/EmptyState";
import { API } from "../api/api";
import { useAuth } from "../context/AuthContext";

const initialForm = { title: "", excerpt: "", content: "" };

export default function Stories() {
  const { user, refreshProfile } = useAuth();
  const [stories, setStories] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState("");

  const load = async () => {
    const { data } = await API.get("/stories");
    setStories(data || []);
  };

  useEffect(() => {
    load();
  }, []);

  const myStoryIds = useMemo(
    () => new Set((user?.stories || []).map((story) => story._id)),
    [user?.stories]
  );

  const resetForm = () => {
    setForm(initialForm);
    setEditingId("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (editingId) {
      await API.put(`/stories/${editingId}`, form);
    } else {
      await API.post("/stories", form);
    }

    resetForm();
    await Promise.all([load(), refreshProfile()]);
  };

  const handleEdit = (story) => {
    setEditingId(story._id);
    setForm({
      title: story.title || "",
      excerpt: story.excerpt || "",
      content: story.content || ""
    });
  };

  const handleDelete = async (id) => {
    await API.delete(`/stories/${id}`);
    if (editingId === id) {
      resetForm();
    }
    await Promise.all([load(), refreshProfile()]);
  };

  return (
    <AppShell title="Success Stories" subtitle="Get inspired by alumni achievements and journeys.">
      {user?.role === "alumni" ? (
        <section className="panel">
          <div className="panel-head">
            <h2>{editingId ? "Edit Story" : "Share Your Story"}</h2>
            {editingId ? <button type="button" className="text-button" onClick={resetForm}>Cancel edit</button> : null}
          </div>
          <form className="form-grid" onSubmit={handleSubmit}>
            <label className="field"><span>Title</span><input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required /></label>
            <label className="field"><span>Short Excerpt</span><input value={form.excerpt} onChange={(e) => setForm({ ...form, excerpt: e.target.value })} required /></label>
            <label className="field form-grid-span"><span>Story Content</span><textarea rows="5" value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} required /></label>
            <button type="submit" className="primary-button">{editingId ? "Update Story" : "Publish Story"}</button>
          </form>
        </section>
      ) : null}

      <section className="story-list">
        {stories.length ? stories.map((story) => (
          <article key={story._id} className="story-card">
            <div className="story-head">
              <div>
                <h3>{story.title}</h3>
                <span className="story-meta">{story.userId?.name || "Alumni"} | {formatDate(story.createdAt)}</span>
              </div>
              <div className="inline-actions">
                <span className="tag">Story</span>
                {myStoryIds.has(story._id) ? (
                  <>
                    <button type="button" className="secondary-button small-button" onClick={() => handleEdit(story)}>Edit</button>
                    <button type="button" className="ghost-danger-button small-button" onClick={() => handleDelete(story._id)}>Delete</button>
                  </>
                ) : null}
              </div>
            </div>
            <p>{story.excerpt || story.content}</p>
            <div className="story-content">{story.content}</div>
          </article>
        )) : <EmptyState title="No success stories yet" text="Published alumni stories will appear here." />}
      </section>
    </AppShell>
  );
}
