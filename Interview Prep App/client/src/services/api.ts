import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

export const apiClient = axios.create({
  baseURL: API_URL,
  headers: { "Content-Type": "application/json" },
});

export function getToken() {
  return localStorage.getItem("token") || localStorage.getItem("interviewace_token");
}

export function setToken(token: string | null) {
  if (!token) {
    localStorage.removeItem("token");
    localStorage.removeItem("interviewace_token");
  } else {
    localStorage.setItem("token", token);
    // keep legacy key for backward compatibility
    localStorage.setItem("interviewace_token", token);
  }
}

apiClient.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export async function apiFetch<T>(
  path: string,
  options?: {
    method?: string;
    body?: unknown;
    token?: string | null;
    signal?: AbortSignal;
  },
): Promise<T> {
  const token = options?.token ?? getToken();
  const res = await apiClient.request<T>({
    url: path,
    method: options?.method || "GET",
    data: options?.body,
    signal: options?.signal,
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
  });
  return res.data;
}

