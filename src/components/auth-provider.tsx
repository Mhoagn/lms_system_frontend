"use client";

    import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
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

/**
 * Asks the backend once who is signed in: the login cookies cannot be read from JavaScript.
 * All tabs share those cookies, so a login or logout in one tab makes the other tabs ask again.
 */
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session>({ status: "loading", user: null });

  const otherTabs = useRef<BroadcastChannel | null>(null);

  const signIn = useCallback((user: User) => {
    setSession({ status: "signed-in", user });
    otherTabs.current?.postMessage("session-changed");
  }, []);

  const reload = useCallback(async () => {
    try {
      setSession({ status: "signed-in", user: await api<User>("/api/me") });
    } catch (error) {
      const guest = error instanceof ApiError && (error.status === 401 || error.status === 404);
      setSession({ status: guest ? "guest" : "unreachable", user: null });
    }
  }, []);

  const signOut = useCallback(async () => {
    await api("/api/auth/logout", { method: "POST" });
    setSession({ status: "guest", user: null });
    otherTabs.current?.postMessage("session-changed");
  }, []);

  useEffect(() => {
    setSessionExpiredHandler(() => setSession({ status: "guest", user: null }));
    void reload();

    const channel = new BroadcastChannel("session");
    channel.onmessage = () => void reload();
    otherTabs.current = channel;
    return () => channel.close();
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
