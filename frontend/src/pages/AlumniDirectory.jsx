import { useEffect, useMemo, useState } from "react";
import AppShell from "../components/AppShell";
import EmptyState from "../components/EmptyState";
import { API } from "../api/api";
import Pagination from "../components/Pagination";

const PAGE_SIZE = 5;

export default function AlumniDirectory() {
  const [alumni, setAlumni] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ search: "", department: "All Departments", skill: "" });
  const [directoryPage, setDirectoryPage] = useState(1);

  useEffect(() => {
    API.get("/users", { params: { role: "alumni", approved: true } })
      .then((res) => setAlumni(res.data || []))
      .finally(() => setLoading(false));
  }, []);

  const departments = useMemo(
    () => ["All Departments", ...new Set(alumni.map((a) => a.profile?.department).filter(Boolean))],
    [alumni]
  );

  const filtered = useMemo(() => {
    return alumni.filter((item) => {
      const haystack = [item.name, item.profile?.company, item.profile?.jobTitle, item.profile?.bio]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      const deptOk =
        filters.department === "All Departments" || item.profile?.department === filters.department;
      const searchOk = haystack.includes(filters.search.toLowerCase());
      const skillOk =
        !filters.skill ||
        (item.profile?.skills || []).some((s) =>
          s.toLowerCase().includes(filters.skill.toLowerCase())
        );
      return deptOk && searchOk && skillOk;
    });
  }, [alumni, filters]);

  const totalDirectoryPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginatedDirectory = filtered.slice((directoryPage - 1) * PAGE_SIZE, directoryPage * PAGE_SIZE);

  return (
    <AppShell
      title="Alumni Directory"
      subtitle={`Explore ${alumni.length} alumni profiles from across all departments.`}
    >
      
      <section className="panel">
        <div className="filters-row">
          <label className="field" style={{ flex: 2 }}>
            <span>Search Alumni</span>
            <input
              className="search-input"
              placeholder="Name, company, job title..."
              value={filters.search}
              onChange={(e) => { setFilters((f) => ({ ...f, search: e.target.value })); setDirectoryPage(1); }}
            />
          </label>
          <label className="field">
            <span>Department</span>
            <select
              value={filters.department}
              onChange={(e) => { setFilters((f) => ({ ...f, department: e.target.value })); setDirectoryPage(1); }}
            >
              {departments.map((d) => <option key={d}>{d}</option>)}
            </select>
          </label>
          <label className="field">
            <span>Skill</span>
            <input
              className="search-input"
              placeholder="e.g. React, Python..."
              value={filters.skill}
              onChange={(e) => { setFilters((f) => ({ ...f, skill: e.target.value })); setDirectoryPage(1); }}
            />
          </label>
        </div>
        {(filters.search || filters.department !== "All Departments" || filters.skill) && (
          <p className="panel-note" style={{ marginTop: 12 }}>
            Showing {filtered.length} of {alumni.length} alumni
          </p>
        )}
      </section>

   
      {loading ? (
        <div className="panel"><p className="panel-note">Loading alumni profiles...</p></div>
      ) : (
        <>
          <section className="card-grid">
            {paginatedDirectory.length ? (
              paginatedDirectory.map((item) => (
                <article key={item._id} className="profile-card">
                  <div className="profile-card-top">
                    {item.avatar ? (
                      <img src={item.avatar} alt={item.name} className="avatar-img card" />
                    ) : (
                      <div className="avatar-dot">{item.name?.charAt(0) || "A"}</div>
                    )}
                    <div>
                      <h3>{item.name}</h3>
                      <p style={{ margin: 0 }}>
                        {item.profile?.jobTitle || "Alumni"}
                        {item.profile?.company ? ` · ${item.profile.company}` : ""}
                      </p>
                    </div>
                  </div>

                  {item.profile?.department && (
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                      <span className="tag">{item.profile.department}</span>
                      {item.profile?.graduationYear && (
                        <span className="tag">Class of {item.profile.graduationYear}</span>
                      )}
                    </div>
                  )}

                  {item.profile?.bio && (
                    <p style={{ fontSize: "0.85rem", color: "var(--muted)" }}>
                      {item.profile.bio.length > 100
                        ? item.profile.bio.slice(0, 100) + "..."
                        : item.profile.bio}
                    </p>
                  )}

                  {item.profile?.skills?.length > 0 && (
                    <div className="chip-row">
                      {item.profile.skills.slice(0, 4).map((skill) => (
                        <span key={skill} className="chip">{skill}</span>
                      ))}
                      {item.profile.skills.length > 4 && (
                        <span className="chip">+{item.profile.skills.length - 4}</span>
                      )}
                    </div>
                  )}
                </article>
              ))
            ) : (
              <div style={{ gridColumn: "1 / -1" }}>
                <EmptyState
                  title="No alumni found"
                  text="Try adjusting your search filters."
                  icon="search"
                />
              </div>
            )}
          </section>

          {filtered.length > 0 && (
            <Pagination
              currentPage={directoryPage}
              totalPages={totalDirectoryPages}
              onPageChange={setDirectoryPage}
              totalItems={filtered.length}
              pageSize={PAGE_SIZE}
            />
          )}
        </>
      )}
    </AppShell>
  );
}
