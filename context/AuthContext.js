"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import * as distributorAuth from "@/lib/api/distributorAuth";
import { getToken, setToken, clearToken } from "@/lib/auth/token";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const router = useRouter();
  const [distributor, setDistributor] = useState(null);
  const [loading, setLoading] = useState(true);

  // On mount: if a token cookie already exists (returning session),
  // fetch the current distributor. If the token's dead, apiFetch
  // clears it on the 401 and we just fall through to "logged out".
  useEffect(() => {
    let cancelled = false;

    async function bootstrap() {
      if (!getToken()) {
        setLoading(false);
        return;
      }

      try {
        const current = await distributorAuth.me();
        if (!cancelled) setDistributor(current);
      } catch {
        // token was invalid/expired; already cleared by apiFetch
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    bootstrap();
    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(async (credentials) => {
    const { distributor: account, token } = await distributorAuth.login(credentials);
    setToken(token);
    setDistributor(account);
    return account;
  }, []);

  const register = useCallback(async (payload) => {
    const { distributor: account, token } = await distributorAuth.register(payload);
    setToken(token);
    setDistributor(account);
    return account;
  }, []);

  const logout = useCallback(async () => {
    try {
      await distributorAuth.logout();
    } catch {
      // even if the API call fails (e.g. token already dead), we still
      // want to clear local state and send the person to login
    }
    clearToken();
    setDistributor(null);
    router.push("/studio/login");
  }, [router]);

  return (
    <AuthContext.Provider value={{ distributor, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}
