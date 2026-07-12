import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { API } from "../api/api";
import { useAuth } from "./AuthContext";

const NotificationContext = createContext(null);

export const NotificationProvider = ({ children }) => {
  const { token, user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);

  const clearNotifications = useCallback(() => {
    setNotifications([]);
    setLoading(false);
  }, []);

  const refreshNotifications = useCallback(async () => {
    if (!token || user?.role === "admin") {
      clearNotifications();
      return [];
    }

    setLoading(true);
    try {
      const { data } = await API.get("/notifications");
      const nextNotifications = data || [];
      setNotifications(nextNotifications);
      return nextNotifications;
    } catch {
      return [];
    } finally {
      setLoading(false);
    }
  }, [clearNotifications, token, user?.role]);

  const markRead = useCallback(async (id) => {
    await API.put(`/notifications/${id}/read`);
    setNotifications((prev) =>
      prev.map((item) => (item._id === id ? { ...item, isRead: true } : item))
    );
  }, []);

  const markAllRead = useCallback(async () => {
    await API.put("/notifications/read-all");
    setNotifications((prev) => prev.map((item) => ({ ...item, isRead: true })));
  }, []);

  useEffect(() => {
    if (!token || user?.role === "admin") {
      clearNotifications();
      return undefined;
    }

    refreshNotifications();
    const interval = setInterval(refreshNotifications, 60000);
    return () => clearInterval(interval);
  }, [clearNotifications, refreshNotifications, token, user?.role]);

  const value = useMemo(
    () => ({
      notifications,
      loading,
      refreshNotifications,
      markRead,
      markAllRead,
    }),
    [loading, markAllRead, markRead, notifications, refreshNotifications]
  );

  return <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>;
};

export const useNotifications = () => useContext(NotificationContext);
