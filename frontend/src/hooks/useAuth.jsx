import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { login, signup, refreshUser } from "../services/authService";
import { setAuthTokenHeader } from "../services/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem("csr_token"));
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem("csr_user")) || null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setAuthTokenHeader(token);
  }, [token]);

  const persist = (sessionToken, sessionUser) => {
    setToken(sessionToken);
    setUser(sessionUser);
    if (sessionToken) {
      localStorage.setItem("csr_token", sessionToken);
      localStorage.setItem("csr_user", JSON.stringify(sessionUser));
    } else {
      localStorage.removeItem("csr_token");
      localStorage.removeItem("csr_user");
    }
  };

  const handleLogin = useCallback(async (payload) => {
    setLoading(true);
    try {
      const data = await login(payload);
      persist(data.token, data.user);
      return data.user;
    } finally {
      setLoading(false);
    }
  }, []);

  const handleSignup = useCallback(async (payload) => {
    setLoading(true);
    try {
      const data = await signup(payload);
      persist(data.token, data.user);
      return data.user;
    } finally {
      setLoading(false);
    }
  }, []);

  const handleLogout = useCallback(() => {
    persist(null, null);
  }, []);

  const refresh = useCallback(async () => {
    if (!token) return null;
    setLoading(true);
    try {
      const data = await refreshUser();
      setUser(data.user);
      return data.user;
    } finally {
      setLoading(false);
    }
  }, [token]);

  return (
    <AuthContext.Provider value={{ user, token, loading, login: handleLogin, signup: handleSignup, logout: handleLogout, refresh }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return context;
};
