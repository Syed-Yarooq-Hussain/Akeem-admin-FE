import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import type { AuthResponse, User } from "../types";
import { api, authStorage, setUnauthorizedHandler } from "../services/api";

interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => authStorage.getUser());
  const navigate = useNavigate();
  const client = useQueryClient();

  useEffect(() => {
    setUnauthorizedHandler(() => {
      setUser(null);
      client.clear();
      navigate("/login", { replace: true });
    });
    return () => setUnauthorizedHandler(null);
  }, [navigate, client]);

  async function login(email: string, password: string) {
    const { data } = await api.post<AuthResponse>("/admin/auth/login", {
      email,
      password,
    });
    if (!data.accessToken || !data.refreshToken)
      throw new Error("The server returned an invalid sign-in response.");
    client.clear();
    authStorage.save(data, { email });
    setUser({ email });
  }

  async function logout() {
    try {
      await api.post("/admin/auth/logout");
    } catch {
      /* Local logout remains available offline. */
    }
    authStorage.clear();
    client.clear();
    setUser(null);
    navigate("/login", { replace: true });
  }

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(authStorage.getAccess()),
      login,
      logout,
    }),
    [user],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used within AuthProvider");
  return value;
}
