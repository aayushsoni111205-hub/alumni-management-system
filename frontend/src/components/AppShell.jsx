import { useEffect, useRef, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useNotifications } from "../context/NotificationContext";
import Icon from "./Icon";

const navByRole = {
  alumni: [
    { to: "/dashboard", label: "Dashboard", icon: "dashboard" },
    { to: "/profile", label: "My Profile", icon: "profile" },
    { to: "/events", label: "Events", icon: "events" },
    { to: "/network", label: "Network", icon: "network" },
    { to: "/stories", label: "Stories", icon: "stories" },
    { to: "/change-password", label: "Change Password", icon: "lock" },
  ],
  student: [
    { to: "/dashboard", label: "Dashboard", icon: "dashboard" },
    { to: "/alumni", label: "Alumni Directory", icon: "users" },
    { to: "/events", label: "Events", icon: "events" },
    { to: "/stories", label: "Success Stories", icon: "stories" },
    { to: "/profile", label: "My Profile", icon: "profile" },
    { to: "/change-password", label: "Change Password", icon: "lock" },
  ],
  admin: [
    { to: "/admin", label: "Dashboard", icon: "dashboard" },
    { to: "/admin/users", label: "Manage Users", icon: "users" },
    { to: "/admin/approvals", label: "Approvals", icon: "approvals" },
    { to: "/admin/events", label: "Events", icon: "events" },
    { to: "/admin/notifications", label: "Notifications", icon: "notifications" },
    { to: "/change-password", label: "Change Password", icon: "lock" },
  ],
};

export const formatDate = (value) => {
  if (!value) return "Not available";
  return new Date(value).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

function BellButton() {
  const [open, setOpen] = useState(false);
  const panelRef = useRef(null);
  const { notifications, loading, refreshNotifications, markRead, markAllRead } = useNotifications();

  const unread = notifications.filter((n) => !n.isRead).length;

  useEffect(() => {
    if (open) {
      refreshNotifications();
    }
  }, [open, refreshNotifications]);

  useEffect(() => {
    const handler = (e) => {
      if (panelRef.current && !panelRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    if (open) document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  return (
    <div className="bell-wrapper" ref={panelRef}>
      <button
        type="button"
        className="bell-button"
        onClick={() => setOpen((o) => !o)}
        aria-label="Notifications"
      >
        <Icon name="bell" size={20} />
        {unread > 0 && (
          <span className="bell-badge">{unread > 99 ? "99+" : unread}</span>
        )}
      </button>

      {open && (
        <div className="bell-panel">
          <div className="bell-panel-head">
            <span className="bell-panel-title">Notifications</span>
            {unread > 0 && (
              <button type="button" className="text-button" onClick={markAllRead}>
                Mark all read
              </button>
            )}
          </div>

          <div className="bell-panel-body">
            {loading && notifications.length === 0 ? (
              <div className="bell-empty">Loading...</div>
            ) : notifications.length === 0 ? (
              <div className="bell-empty">
                <Icon name="bell" size={28} />
                <span>All caught up!</span>
              </div>
            ) : (
              notifications.slice(0, 8).map((item) => (
                <div
                  key={item._id}
                  className={`bell-item${item.isRead ? " bell-item-read" : ""}`}
                >
                  <div className="bell-item-dot" />
                  <div className="bell-item-body">
                    <strong>{item.title || "Update"}</strong>
                    <p>{item.message}</p>
                    <span>{formatDate(item.createdAt)}</span>
                  </div>
                  {!item.isRead && (
                    <button
                      type="button"
                      className="secondary-button small-button"
                      onClick={() => markRead(item._id)}
                    >
                      Read
                    </button>
                  )}
                </div>
              ))
            )}
          </div>

          {notifications.length > 8 && (
            <div className="bell-panel-footer">
              <a href="/dashboard" className="text-link">
                View all in Dashboard →
              </a>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function AppShell({ title, subtitle, children, actions }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const navItems = navByRole[user?.role] || [];
  const isAdminRole = user?.role === "admin";
  const canOpenProfile = user?.role === "alumni" || user?.role === "student";

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const handleUserChipClick = () => {
    if (canOpenProfile) {
      navigate("/profile");
    }
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand-block">
          <div className="brand-mark">AM</div>
          <div>
            <div className="brand-title">Alumni Portal</div>
            <div className="brand-subtitle">
              {isAdminRole ? "Admin Panel" : "Connected Alumni Network"}
            </div>
          </div>
        </div>

        <div className="topbar-actions">
          {!isAdminRole && <BellButton />}

          <button
            type="button"
            className={`user-chip${canOpenProfile ? " user-chip-clickable" : ""}`}
            onClick={handleUserChipClick}
          >
            {user?.avatar ? (
              <img src={user.avatar} alt={user?.name} className="avatar-img sm" />
            ) : (
              <div className="avatar-dot sm">{user?.name?.charAt(0) || "U"}</div>
            )}
            <div>
              <div className="user-chip-name">{user?.name}</div>
              <div className="user-chip-role">{user?.role}</div>
            </div>
          </button>
          <button type="button" className="ghost-danger-button small-button" onClick={handleLogout}>
            <Icon name="logout" size={15} />
            Logout
          </button>
        </div>
      </header>

      <div className="shell-body">
        <aside className="sidebar">
          <nav className="sidebar-nav">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/admin" || item.to === "/dashboard"}
                className={({ isActive }) => `sidebar-link${isActive ? " active" : ""}`}
              >
                <Icon name={item.icon} size={17} />
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>
        </aside>

        <main className="shell-main">
          <div className="page-heading">
            <div>
              <h1>{title}</h1>
              {subtitle ? <p>{subtitle}</p> : null}
            </div>
            {actions ? <div>{actions}</div> : null}
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}
