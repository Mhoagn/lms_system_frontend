"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api, ApiError, setSessionExpiredHandler, type User } from "@/lib/api";

type Session =
  | { status: "loading"; user: null }
  | { status: "guest"; user: null }
  | { status: "unreachable"; user: null }
  | { status: "signed-in"; user: User };

type Auth = Session & {
  signIn: (user: User) => void;
  signOut: () => Promise<void>;
  reload: () => Promise<void>;
};

const AuthContext = createContext<Auth | null>(null);

/** Asks the backend once who is signed in: the login cookies cannot be read from JavaScript. */
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session>({ status: "loading", user: null });

  const signIn = useCallback((user: User) => setSession({ status: "signed-in", user }), []);

  const reload = useCallback(async () => {
    try {
      signIn(await api<User>("/api/me"));
    } catch (error) {
      const guest = error instanceof ApiError && (error.status === 401 || error.status === 404);
      setSession({ status: guest ? "guest" : "unreachable", user: null });
    }
  }, [signIn]);

  const signOut = useCallback(async () => {
    await api("/api/auth/logout", { method: "POST" });
    setSession({ status: "guest", user: null });
  }, []);

  useEffect(() => {
    setSessionExpiredHandler(() => setSession({ status: "guest", user: null }));
    void reload();
  }, [reload]);

  const value = useMemo(() => ({ ...session, signIn, signOut, reload }), [session, signIn, signOut, reload]);
  return <AuthContext value={value}>{children}</AuthContext>;
}

export function useAuth(): Auth {
  const auth = useContext(AuthContext);
  if (!auth) {
    throw new Error("useAuth needs AuthProvider above it");
  }
  return auth;
}
