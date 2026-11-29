import axios, { type AxiosError, type InternalAxiosRequestConfig } from "axios";
import type { AuthResponse, User } from "../types";
export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:3000/api";
// The backend returns tokens, not cookies. Keep tokens in memory; reload requires login.
let session: (AuthResponse & { user: User }) | null = null;
let generation = 0;
export const authStorage = {
  getAccess: () => session?.accessToken,
  getRefresh: () => session?.refreshToken,
  getUser: () => session?.user ?? null,
  save: (auth: AuthResponse, user: User) => {
    session = { ...auth, user };
  },
  clear: () => {
    generation++;
    session = null;
  },
};
export const api = axios.create({ baseURL: API_BASE_URL, timeout: 30000 });
const authApi = axios.create({ baseURL: API_BASE_URL, timeout: 30000 });
let refreshRequest: Promise<string | null> | null = null;
let onUnauthorized: (() => void) | null = null;
export function setUnauthorizedHandler(handler: (() => void) | null) {
  onUnauthorized = handler;
}
function expire() {
  authStorage.clear();
  onUnauthorized?.();
}
api.interceptors.request.use((config) => {
  if (session) config.headers.Authorization = `Bearer ${session.accessToken}`;
  return config;
});
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as
      (InternalAxiosRequestConfig & { _retry?: boolean }) | undefined;
    if (
      error.response?.status !== 401 ||
      !original ||
      /\/auth\/(login|refresh)/.test(original.url || "")
    )
      throw error;
    if (original._retry || !session) {
      expire();
      throw error;
    }
    original._retry = true;
    // A response from an older request may arrive after another request refreshed.
    if (original.headers.Authorization !== `Bearer ${session.accessToken}`) {
      original.headers.Authorization = `Bearer ${session.accessToken}`;
      return api(original);
    }
    if (!refreshRequest) {
      const currentGeneration = generation;
      const currentSession = session;
      refreshRequest = authApi
        .post<AuthResponse>("/admin/auth/refresh", {
          refreshToken: currentSession.refreshToken,
        })
        .then(({ data }) => {
          if (generation !== currentGeneration) return null;
          if (!data.accessToken || !data.refreshToken)
            throw new Error("Invalid refresh response");
          authStorage.save(data, currentSession.user);
          return data.accessToken;
        })
        .catch(() => {
          if (generation === currentGeneration) expire();
          return null;
        })
        .finally(() => {
          refreshRequest = null;
        });
    }
    const token = await refreshRequest;
    if (!token) throw error;
    original.headers.Authorization = `Bearer ${token}`;
    return api(original);
  },
);
