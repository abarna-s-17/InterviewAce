import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { apiFetch, apiClient, getToken, setToken } from "../services/api";

type User = {
  email: string;
  role: string;
  name: string;
  xp?: number;
  streak?: number;
  bookmarksCount?: number;
};

type AuthContextValue = {
  token: string | null;
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  refreshMe: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setLocalToken] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshMe = async () => {
    const t = getToken();
    if (!t) {
      setUser(null);
      setLocalToken(null);
      localStorage.removeItem("userRole");
      return;
    }
    const data = await apiFetch<User>("/auth/me", { token: t });
    setUser(data);
    setLocalToken(t);
    localStorage.setItem("userRole", data.role);
  };

  useEffect(() => {
    refreshMe()
      .catch(() => {
        setToken(null);
        setUser(null);
        setLocalToken(null);
      })
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const login = async (email: string, password: string) => {
    setLoading(true);
    try {
      const { data } = await apiClient.post<{ token: string; user: User }>("/auth/login", {
        email,
        password,
      });
      setToken(data.token);
      setLocalToken(data.token);
      setUser(data.user);
      localStorage.setItem("userRole", data.user.role);
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    setLocalToken(null);
    localStorage.removeItem("userRole");
  };

  const value = useMemo(
    () => ({ token, user, loading, login, logout, refreshMe }),
    [token, user, loading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

