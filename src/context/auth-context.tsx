"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { UserService } from "@/services/user.service";
import { DEFAULT_ROUTE } from "@/lib/permissions";
import type { Session } from "@/lib/types";

const SESSION_KEY = "commerceflow_session_v1";

interface AuthContextValue {
  user: Session | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<{ ok: true } | { ok: false; error: string }>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const raw = window.localStorage.getItem(SESSION_KEY);
    if (raw) {
      try {
        setUser(JSON.parse(raw) as Session);
      } catch {
        window.localStorage.removeItem(SESSION_KEY);
      }
    }
    setLoading(false);
  }, []);

  async function login(email: string, password: string) {
    const account = await UserService.authenticate(email, password);
    if (!account) {
      return { ok: false as const, error: "Invalid email or password." };
    }
    const session: Session = {
      id: account.id,
      name: account.name,
      email: account.email,
      role: account.role,
      branchId: account.branchId,
    };
    window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    setUser(session);
    router.push(DEFAULT_ROUTE[session.role]);
    return { ok: true as const };
  }

  function logout() {
    window.localStorage.removeItem(SESSION_KEY);
    setUser(null);
    router.push("/login");
  }

  return <AuthContext.Provider value={{ user, loading, login, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
