import { useCallback, useEffect, useMemo, useState } from "react";
import { AUTH_EXPIRED_EVENT } from "../services/apiClient";
import * as authService from "../services/authService";
import { AuthContext } from "./authContext";

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  // true while we check a saved session at startup
  const [loading, setLoading] = useState(() => authService.hasSession());
  const [error, setError] = useState(null);

  // 1. Restore the session when the app starts
  useEffect(() => {
    if (!authService.hasSession()) return;

    let ignore = false; // protects against updating after cleanup

    authService
      .fetchCurrentUser()
      .then((currentUser) => {
        if (!ignore) setUser(currentUser);
      })
      .catch((err) => {
        if (ignore) return;
        if (err.status === 401) {
          authService.logout();
          setUser(null);
        } else {
          // Offline or server problem: keep the saved user
          setUser(authService.getCachedUser());
        }
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, []);

  // 2. If the API client says the session expired, log out in the UI
  useEffect(() => {
    function handleExpired() {
      setUser(null);
    }
    window.addEventListener(AUTH_EXPIRED_EVENT, handleExpired);
    return () => window.removeEventListener(AUTH_EXPIRED_EVENT, handleExpired);
  }, []);

  const login = useCallback(async (credentials) => {
    setError(null);
    try {
      const loggedInUser = await authService.login(credentials);
      setUser(loggedInUser);
      return loggedInUser;
    } catch (err) {
      setError(err);
      throw err;
    }
  }, []);

  const signup = useCallback(async (details) => {
    setError(null);
    try {
      const newUser = await authService.signup(details);
      setUser(newUser);
      return newUser;
    } catch (err) {
      setError(err);
      throw err;
    }
  }, []);

  // Errors stay with the Google button (they are not email/password errors)
  const loginWithGoogle = useCallback(async () => {
    setError(null);
    const result = await authService.loginWithGoogle();
    setUser(result.user);
    return result;
  }, []);

  const logout = useCallback(() => {
    authService.logout();
    setUser(null);
    setError(null);
  }, []);

  const clearError = useCallback(() => setError(null), []);

  const value = useMemo(
    () => ({
      user,
      loading,
      error,
      isAuthenticated: Boolean(user),
      login,
      signup,
      loginWithGoogle,
      logout,
      clearError,
    }),
    [user, loading, error, login, signup, loginWithGoogle, logout, clearError]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}