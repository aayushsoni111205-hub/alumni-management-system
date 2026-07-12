import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { API } from "../api/api";
import AppShell, { formatDate } from "../components/AppShell";
import EmptyState from "../components/EmptyState";
import { useAuth } from "../context/AuthContext";
import { useNotifications } from "../context/NotificationContext";
import Icon from "../components/Icon";

const MetricCard = ({ label, value, icon, tone = "blue" }) => (
  <article className="metric-card">
    <div className={`metric-icon tone-${tone}`}>
      <Icon name={icon} size={22} />
    </div>
    <div>
      <div className="metric-label">{label}</div>
      <div className="metric-value">{value}</div>
    </div>
  </article>
);

export default function Dashboard() {
  const { user } = useAuth();
  const { notifications, markRead, markAllRead } = useNotifications();
  const [events, setEvents] = useState([]);
  const [myEvents, setMyEvents] = useState([]);
  const [connections, setConnections] = useState([]);
  const [stories, setStories] = useState([]);
  const [alumni, setAlumni] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const requests = [
        API.get("/events"),
        API.get("/events/my"),
        API.get("/stories"),
      ];
      if (user?.role === "alumni") {
        requests.push(API.get("/network"));
        requests.push(API.get("/users", { params: { role: "alumni", approved: true } }));
      }
      if (user?.role === "student") {
        requests.push(API.get("/users", { params: { role: "alumni", approved: true } }));
      }
      const responses = await Promise.all(requests);
      setEvents(responses[0].data || []);
      setMyEvents(responses[1].data || []);
      setStories(responses[2].data || []);
      if (user?.role === "alumni") {
        setConnections(responses[3].data || []);
        setAlumni(responses[4].data || []);
      }
      if (user?.role === "student") {
        setAlumni(responses[3].data || []);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [user?.role]);

  const upcomingEvents = useMemo(
    () => events.filter((e) => new Date(e.date) >= new Date()).slice(0, 4),
    [events]
  );
  const acceptedConnections = useMemo(
    () => connections.filter((c) => c.status === "accepted").length,
    [connections]
  );
  const unreadNotifications = useMemo(
    () => notifications.filter((n) => !n.isRead).length,
    [notifications]
  );

  if (user?.role === "admin") return null;
  const isAlumni = user?.role === "alumni";

  return (
    <AppShell
      title={`Welcome back, ${user?.name?.split(" ")[0] || "User"}! 👋`}
      subtitle={
        isAlumni
          ? "Here's what's happening in your alumni network."
          : "Explore alumni connections and opportunities."
      }
    >
      
      <section className="metrics-grid">
        {isAlumni ? (
          <>
            <MetricCard label="My Events" value={myEvents.length} icon="events" tone="blue" />
            <MetricCard label="Connections" value={acceptedConnections} icon="network" tone="green" />
            <MetricCard label="Unread Alerts" value={unreadNotifications} icon="bell" tone="orange" />
            <MetricCard
              label="Profile Status"
              value={user?.isApproved ? "✓ Approved" : "Pending"}
              icon="profile"
              tone="purple"
            />
          </>
        ) : (
          <>
            <MetricCard label="Total Alumni" value={alumni.length} icon="users" tone="blue" />
            <MetricCard label="Upcoming Events" value={upcomingEvents.length} icon="events" tone="green" />
            <MetricCard label="My Registrations" value={myEvents.length} icon="approvals" tone="purple" />
            <MetricCard label="Success Stories" value={stories.length} icon="stories" tone="orange" />
          </>
        )}
      </section>

     
      <section className="content-grid">
       
        <div className="panel panel-wide">
          <div className="panel-head">
            <h2>{isAlumni ? "Upcoming Events" : "Recent Success Stories"}</h2>
            <Link to={isAlumni ? "/events" : "/stories"} className="text-link">
              View All →
            </Link>
          </div>
          {loading ? (
            <p className="panel-note">Loading data...</p>
          ) : isAlumni ? (
            upcomingEvents.length ? (
              <div className="list-stack">
                {upcomingEvents.map((event) => (
                  <div key={event._id} className="list-card">
                    <div>
                      <strong>{event.title}</strong>
                      <span>{formatDate(event.date)} · {event.location || "Campus / Online"}</span>
                    </div>
                    <span className="tag">{event.category || "Event"}</span>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState title="No upcoming events" text="Events will show up here once admins create them." icon="events" />
            )
          ) : stories.length ? (
            <div className="story-list">
              {stories.slice(0, 3).map((story) => (
                <article key={story._id} className="story-card">
                  <h3>{story.title}</h3>
                  <p>{story.excerpt || story.content?.slice(0, 120) + "..."}</p>
                  <span className="story-meta">
                    {story.userId?.name || "Alumni"} · {formatDate(story.createdAt)}
                  </span>
                </article>
              ))}
            </div>
          ) : (
            <EmptyState title="No success stories yet" text="Alumni stories will appear here once published." icon="stories" />
          )}
        </div>

        
        <div className="panel">
          <div className="panel-head">
            <h2>Notifications</h2>
            {notifications.length > 0 && (
              <button type="button" className="text-button" onClick={markAllRead}>
                Mark all read
              </button>
            )}
          </div>
          {notifications.length ? (
            <div className="notification-list">
              {notifications.slice(0, 5).map((item) => (
                <div className={`notification-item${item.isRead ? " read" : ""}`} key={item._id}>
                  <div>
                    <strong>{item.title || "Update"}</strong>
                    <p>{item.message}</p>
                  </div>
                  {!item.isRead ? (
                    <button
                      type="button"
                      className="secondary-button small-button"
                      onClick={() => markRead(item._id)}
                    >
                      Read
                    </button>
                  ) : (
                    <span className="tag success-tag">Read</span>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <EmptyState title="All caught up!" text="New announcements will appear here." icon="bell" />
          )}
        </div>
      </section>

    
      <section className="action-grid">
        {(isAlumni
          ? [
              { to: "/events", title: "Browse Events", text: "Discover networking opportunities", tone: "tone-blue", icon: "events" },
              { to: "/network", title: "Connect with Alumni", text: "Grow your professional network", tone: "tone-green", icon: "network" },
              { to: "/profile", title: "Update Profile", text: "Keep your information current", tone: "tone-purple", icon: "profile" },
            ]
          : [
              { to: "/alumni", title: "Browse Alumni", text: "Connect with successful graduates", tone: "tone-blue", icon: "users" },
              { to: "/events", title: "Join Events", text: "Participate in networking events", tone: "tone-green", icon: "events" },
              { to: "/stories", title: "Read Stories", text: "Get inspired by alumni journeys", tone: "tone-purple", icon: "stories" },
            ]
        ).map((item) => (
          <Link key={item.title} to={item.to} className={`action-card ${item.tone}`}>
            <Icon name={item.icon} size={22} />
            <h3>{item.title}</h3>
            <p>{item.text}</p>
          </Link>
        ))}
      </section>
    </AppShell>
  );
}
