import { useEffect, useMemo, useState } from "react";
import AppShell from "../components/AppShell";
import EmptyState from "../components/EmptyState";
import { API } from "../api/api";
import { useAuth } from "../context/AuthContext";
import Pagination from "../components/Pagination";

const PAGE_SIZE = 5;

export default function Network() {
  const { user } = useAuth();
  const [alumni, setAlumni] = useState([]);
  const [connections, setConnections] = useState([]);
  const [filters, setFilters] = useState({ search: "", department: "All" });
  const [networkPage, setNetworkPage] = useState(1);

  const load = async () => {
    const [alumniRes, connectionsRes] = await Promise.all([
      API.get("/users", { params: { role: "alumni", approved: true } }),
      API.get("/network")
    ]);

    setAlumni((alumniRes.data || []).filter((item) => item._id !== user?.id));
    setConnections(connectionsRes.data || []);
  };

  useEffect(() => {
    load();
  }, [user?.id]);

  const departments = useMemo(
    () => ["All", ...new Set(alumni.map((item) => item.profile?.department).filter(Boolean))],
    [alumni]
  );

  const connectionMap = useMemo(() => {
    const map = new Map();

    connections.forEach((connection) => {
      const otherUser = connection.sender?._id === user?.id ? connection.receiver : connection.sender;
      if (otherUser?._id) {
        map.set(otherUser._id, connection);
      }
    });

    return map;
  }, [connections, user?.id]);

  const filtered = useMemo(() => alumni.filter((item) => {
    const matchesSearch = [item.name, item.profile?.company, item.profile?.jobTitle]
      .filter(Boolean)
      .some((value) => value.toLowerCase().includes(filters.search.toLowerCase()));

    const matchesDepartment = filters.department === "All" || item.profile?.department === filters.department;
    return matchesSearch && matchesDepartment;
  }), [alumni, filters]);

  const totalNetworkPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginatedAlumni = filtered.slice((networkPage - 1) * PAGE_SIZE, networkPage * PAGE_SIZE);

  const acceptedConnections = useMemo(
    () => connections.filter((item) => item.status === "accepted"),
    [connections]
  );

  const receivedRequests = useMemo(
    () => connections.filter((item) => item.status === "pending" && item.receiver?._id === user?.id),
    [connections, user?.id]
  );

  const sentRequests = useMemo(
    () => connections.filter((item) => item.status === "pending" && item.sender?._id === user?.id),
    [connections, user?.id]
  );

  const handleConnect = async (receiverId) => {
    await API.post("/network/send", { receiverId });
    await load();
  };

  const handleAccept = async (id) => {
    await API.put(`/network/accept/${id}`);
    await load();
  };

  const handleReject = async (id) => {
    await API.put(`/network/reject/${id}`);
    await load();
  };

  const handleCancel = async (id) => {
    await API.delete(`/network/${id}`);
    await load();
  };

  const renderConnectionStatus = (item) => {
    const connection = connectionMap.get(item._id);

    if (!connection) {
      return (
        <button type="button" className="secondary-button" onClick={() => handleConnect(item._id)}>
          Connect
        </button>
      );
    }

    if (connection.status === "accepted") {
      return (
        <div className="inline-actions">
          <span className="tag success-tag">Connected</span>
          <button type="button" className="ghost-danger-button small-button" onClick={() => handleCancel(connection._id)}>
            Remove
          </button>
        </div>
      );
    }

    if (connection.status === "pending" && connection.receiver?._id === user?.id) {
      return (
        <div className="inline-actions">
          <button type="button" className="primary-button small-button" onClick={() => handleAccept(connection._id)}>
            Accept
          </button>
          <button type="button" className="ghost-danger-button small-button" onClick={() => handleReject(connection._id)}>
            Reject
          </button>
        </div>
      );
    }

    if (connection.status === "pending") {
      return (
        <div className="inline-actions">
          <span className="tag">Pending</span>
          <button type="button" className="ghost-danger-button small-button" onClick={() => handleCancel(connection._id)}>
            Cancel
          </button>
        </div>
      );
    }

    return <span className="tag">{connection.status}</span>;
  };

  return (
    <AppShell title="Alumni Network" subtitle="Connect with fellow alumni and expand your network.">
      <section className="metrics-grid">
        <article className="metric-card"><div><div className="metric-label">Total Alumni</div><div className="metric-value">{alumni.length}</div></div></article>
        <article className="metric-card"><div><div className="metric-label">My Connections</div><div className="metric-value">{acceptedConnections.length}</div></div></article>
        <article className="metric-card"><div><div className="metric-label">Received Requests</div><div className="metric-value">{receivedRequests.length}</div></div></article>
        <article className="metric-card"><div><div className="metric-label">Sent Requests</div><div className="metric-value">{sentRequests.length}</div></div></article>
      </section>

      <section className="panel">
        <div className="filters-row">
          <input
            className="search-input"
            placeholder="Search by name, company, or position..."
            value={filters.search}
            onChange={(e) => { setFilters({ ...filters, search: e.target.value }); setNetworkPage(1); }}
          />
          <select value={filters.department} onChange={(e) => { setFilters({ ...filters, department: e.target.value }); setNetworkPage(1); }}>
            {departments.map((item) => <option key={item}>{item}</option>)}
          </select>
        </div>
      </section>

      {receivedRequests.length ? (
        <section className="panel">
          <div className="panel-head"><h2>Incoming Requests</h2></div>
          <div className="list-stack">
            {receivedRequests.map((item) => (
              <div key={item._id} className="list-card admin-list-card">
                <div>
                  <strong>{item.sender?.name}</strong>
                  <span>{item.sender?.email}</span>
                </div>
                <div className="inline-actions">
                  <button type="button" className="primary-button small-button" onClick={() => handleAccept(item._id)}>Accept</button>
                  <button type="button" className="ghost-danger-button small-button" onClick={() => handleReject(item._id)}>Reject</button>
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {sentRequests.length ? (
        <section className="panel">
          <div className="panel-head"><h2>Sent Requests</h2></div>
          <div className="list-stack">
            {sentRequests.map((item) => (
              <div key={item._id} className="list-card admin-list-card">
                <div>
                  <strong>{item.receiver?.name}</strong>
                  <span>{item.receiver?.email}</span>
                </div>
                <div className="inline-actions">
                  <span className="tag">Pending</span>
                  <button type="button" className="ghost-danger-button small-button" onClick={() => handleCancel(item._id)}>Cancel</button>
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      <section className="card-grid">
        {paginatedAlumni.length ? paginatedAlumni.map((item) => (
          <article key={item._id} className="profile-card">
            <div className="profile-card-top">
              {item.avatar ? (
                <img src={item.avatar} alt={item.name} className="avatar-img card" />
              ) : (
                <div className="avatar-dot">{item.name?.charAt(0) || "A"}</div>
              )}
              <div>
                <h3>{item.name}</h3>
                <p>{item.profile?.jobTitle || "Alumni Member"}</p>
              </div>
            </div>
            <p>{item.profile?.company || "Company not added"} | {item.profile?.department || "Department not added"}</p>
            <p>{item.profile?.bio || "No bio shared yet."}</p>
            {renderConnectionStatus(item)}
          </article>
        )) : <EmptyState title="No alumni found" text="Try a different search or department filter." />}
      </section>

      {filtered.length > 0 && (
        <Pagination
          currentPage={networkPage}
          totalPages={totalNetworkPages}
          onPageChange={setNetworkPage}
          totalItems={filtered.length}
          pageSize={PAGE_SIZE}
        />
      )}
    </AppShell>
  );
}
