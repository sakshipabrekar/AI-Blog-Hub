import {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
} from "react";
import { loginUser, registerUser } from "../api/auth";
import { getMe } from "../api/users";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [accessToken, setAccessToken] = useState(
    () => localStorage.getItem("bg_access_token") || null
  );
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem("bg_user");
    return raw ? JSON.parse(raw) : null;
  });
  const [userLoading, setUserLoading] = useState(false);

  const persistSession = useCallback((data) => {
    const access = data.accessToken || data.token;
    const refresh = data.refreshToken;
    const userData = data.user || null;

    if (access) {
      localStorage.setItem("bg_access_token", access);
      setAccessToken(access);
    }
    if (refresh) {
      localStorage.setItem("bg_refresh_token", refresh);
    }
    if (userData) {
      localStorage.setItem("bg_user", JSON.stringify(userData));
      setUser(userData);
    }
  }, []);

  const refreshProfile = useCallback(async () => {
    setUserLoading(true);
    try {
      const { data } = await getMe();
      const profile = data.user || data;
      localStorage.setItem("bg_user", JSON.stringify(profile));
      setUser(profile);
      return profile;
    } finally {
      setUserLoading(false);
    }
  }, []);

  // On app load, if we have a token but no/stale user profile, fetch it.
  useEffect(() => {
    if (accessToken) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- bootstraps profile once on app load
      refreshProfile().catch(() => {
        // token may be invalid/expired — axios interceptor handles refresh/logout
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const login = useCallback(
    async (emailOrUsername, password) => {
      const { data } = await loginUser({ emailOrUsername, password });
      persistSession(data);
      // Backend login response may not include full profile/role — fetch it.
      try {
        await refreshProfile();
      } catch {
        // non-fatal — user can still use the app, role-gated UI just won't show
      }
      return data;
    },
    [persistSession, refreshProfile]
  );

  const register = useCallback(async (payload) => {
    const { data } = await registerUser(payload);
    return data;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("bg_access_token");
    localStorage.removeItem("bg_refresh_token");
    localStorage.removeItem("bg_user");
    setAccessToken(null);
    setUser(null);
  }, []);

  const isAdmin =
    user?.role === "admin" || user?.role === "Admin" || user?.isAdmin === true;

  const value = {
    accessToken,
    user,
    userLoading,
    isAuthenticated: Boolean(accessToken),
    isAdmin,
    login,
    register,
    logout,
    refreshProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
