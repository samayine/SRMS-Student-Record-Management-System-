import { useCallback, useEffect, useMemo, useState } from "react";
import PropTypes from "prop-types";
import {
  apiRequest,
  getStoredToken,
  setStoredToken,
} from "../services/apiClient";
import { AuthContext } from "./authHelpers";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => getStoredToken());
  const [loading, setLoading] = useState(() => Boolean(getStoredToken()));

  const logout = useCallback(() => {
    setStoredToken(null);
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    let active = true;
    const stored = getStoredToken();
    if (!stored) {
      setLoading(false);
      return undefined;
    }

    apiRequest("/auth/me", { token: stored })
      .then((data) => {
        if (active) {
          setUser(data.user);
        }
      })
      .catch(() => {
        if (active) {
          logout();
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [logout]);

  const login = useCallback(async ({ identifier, password, role }) => {
    const data = await apiRequest("/auth/login", {
      method: "POST",
      body: { identifier, password, role },
    });
    setStoredToken(data.token);
    setToken(data.token);
    setUser(data.user);
    return data.user;
  }, []);

  const registerParent = useCallback(async (payload) => {
    const data = await apiRequest("/auth/register-parent", {
      method: "POST",
      body: payload,
    });
    setStoredToken(data.token);
    setToken(data.token);
    setUser(data.user);
    return data.user;
  }, []);

  const updatePassword = useCallback(async (newPassword) => {
    return apiRequest("/auth/password", {
      method: "PATCH",
      body: { newPassword },
    });
  }, []);

  const value = useMemo(
    () => ({
      user,
      token,
      loading,
      login,
      registerParent,
      updatePassword,
      logout,
    }),
    [user, token, loading, login, registerParent, updatePassword, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

AuthProvider.propTypes = {
  children: PropTypes.node.isRequired,
};
