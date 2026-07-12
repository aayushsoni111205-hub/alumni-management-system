import { createContext, useContext, useEffect, useState } from "react";
import { API } from "../api/api";

const AuthContext = createContext(null);

const STORAGE_KEYS = {
  token: "token",
  user: "user"
};

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(localStorage.getItem(STORAGE_KEYS.token));
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem(STORAGE_KEYS.user);
    return stored ? JSON.parse(stored) : null;
  });
  const [loading, setLoading] = useState(Boolean(token));

  const persistSession = (nextToken, nextUser) => {
    localStorage.setItem(STORAGE_KEYS.token, nextToken);
    localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(nextUser));
    setToken(nextToken);
    setUser(nextUser);
  };

  const clearSession = () => {
    localStorage.removeItem(STORAGE_KEYS.token);
    localStorage.removeItem(STORAGE_KEYS.user);
    setToken(null);
    setUser(null);
  };

  const refreshProfile = async () => {
    if (!localStorage.getItem(STORAGE_KEYS.token)) {
      setLoading(false);
      return null;
    }

    try {
      const { data } = await API.get("/users/me");
      const nextUser = {
        id: data._id,
        name: data.name,
        email: data.email,
        role: data.role,
        isApproved: data.isApproved,
        isBlocked: data.isBlocked,
        profile: data.profile || null,
        stories: data.stories || [],
        avatar: data.avatar || null
      };

      localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(nextUser));
      setUser(nextUser);
      return nextUser;
    } catch (error) {
      clearSession();
      return null;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshProfile();
  }, []);

  const login = async (credentials) => {
    const { data } = await API.post("/auth/login", credentials);
    persistSession(data.accessToken, data.user);
    setLoading(true);
    return refreshProfile();
  };

  const logout = () => {
    clearSession();
  };

  const updateUser = (nextUser) => {
    localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(nextUser));
    setUser(nextUser);
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        loading,
        login,
        logout,
        refreshProfile,
        updateUser
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
