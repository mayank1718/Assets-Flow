import { useCallback, useContext } from "react";
import { AuthContext } from "../context/auth.context";
import {
  getMeApi,
  loginApi,
  logoutApi,
  registerApi,
} from "../services/auth.service";

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }

  const { loading, setLoading, error, setError, user, setUser } = context;

  const clearError = useCallback(() => setError(null), [setError]);

  const handleRegister = useCallback(
    async (fullName, email, password, department, employeeId, designation) => {
      setLoading(true);
      setError(null);

      try {
        const data = await registerApi(
          fullName,
          email,
          password,
          department,
          employeeId,
          designation,
        );

        if (data.success && data.user) {
          setUser(data.user);
        }

        return Boolean(data.success);
      } catch (err) {
        console.error("Registration failed:", err);
        setError(err);
        return false;
      } finally {
        setLoading(false);
      }
    },
    [setError, setLoading, setUser],
  );

  const handleLogin = useCallback(
    async (email, password) => {
      setLoading(true);
      setError(null);

      try {
        const data = await loginApi(email, password);

        if (data.success) {
          setUser(data.user);
        }

        return Boolean(data.success);
      } catch (err) {
        console.error("Login failed:", err);
        setError(err);
        return false;
      } finally {
        setLoading(false);
      }
    },
    [setError, setLoading, setUser],
  );

  const handleGetMe = useCallback(async () => {
    setLoading(true);

    try {
      const data = await getMeApi();

      if (data.success) {
        setUser(data.user);
      }

      return Boolean(data.success);
    } catch {
      setUser(null);
      return false;
    } finally {
      setLoading(false);
    }
  }, [setLoading, setUser]);

  const handleLogout = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await logoutApi();

      if (data.success) {
        setUser(null);
      }

      return Boolean(data.success);
    } catch (err) {
      console.error("Logout failed:", err);
      setUser(null);
      setError(err);
      return false;
    } finally {
      setLoading(false);
    }
  }, [setError, setLoading, setUser]);

  return {
    loading,
    error,
    user,
    clearError,
    handleRegister,
    handleLogin,
    handleGetMe,
    handleLogout,
  };
};
