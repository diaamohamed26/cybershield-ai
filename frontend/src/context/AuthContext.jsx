
import {
  createContext,
  useCallback,
  useEffect,
  useState,
} from "react";

import authService from "../services/authService";
import {
  setAccessToken,
  clearAccessToken,
} from "../services/api";

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // LOGIN
  const login = useCallback(async (credentials) => {
    const data = await authService.login(credentials);

    if (!data?.access_token || !data?.user) {
      throw new Error("Invalid login response from server.");
    }

    setAccessToken(data.access_token);
    setUser(data.user);

    return data.user;
  }, []);

  // REGISTER
  const register = useCallback(async (userData) => {
    return await authService.register(userData);
  }, []);

  // LOGOUT
  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } finally {
      clearAccessToken();
      setUser(null);
    }
  }, []);

  // RESTORE SESSION
  const initializeAuth = useCallback(async () => {
    try {
      const tokenData = await authService.refresh();

      if (!tokenData?.access_token) {
        throw new Error("Session could not be restored.");
      }

      setAccessToken(tokenData.access_token);

      const currentUser = await authService.getMe();

      setUser(currentUser);
    } catch (error) {
      clearAccessToken();
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  // INITIALIZE AUTHENTICATION
  useEffect(() => {
    initializeAuth();
  }, [initializeAuth]);

  const isAuthenticated = Boolean(user);

  const isAdmin = user?.role === "admin";
  const isUser = user?.role === "user";

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated,
        isAdmin,
        isUser,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
