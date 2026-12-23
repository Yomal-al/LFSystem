import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
// @ts-ignore
import api from "../../api.js";
import { SESSION_CHECK_EVENT } from "./sessionEvents";

export type Role = "USER" | "ADMIN";
export type User = { email: string; role: Role };

type AuthContextType = {
  user: User | null;
  /** True only while a saved login is being checked on page load. */
  loading: boolean;
  /** A saved login exists but the server could not be asked about it. */
  unreachable: boolean;
  refreshSession: () => Promise<User | null>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextType | null>(null);

function savedToken(): string | null {
  try {
    return localStorage.getItem("token");
  } catch {
    return null;
  }
}

function forgetToken() {
  try {
    localStorage.removeItem("token");
  } catch {
    // Storage is blocked, so there was nothing saved.
  }
}

function errorStatus(error: unknown): number | undefined {
  return (error as { response?: { status?: number } } | null)?.response?.status;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  // Visitors without a saved login see the page at once, with no loading screen.
  const [loading, setLoading] = useState(() => savedToken() !== null);
  const [unreachable, setUnreachable] = useState(false);
  const latestCheck = useRef(0);

  /** Asks the backend who the token belongs to. The browser never decides the role. */
  const refreshSession = useCallback(async (): Promise<User | null> => {
    const check = ++latestCheck.current;
    const token = savedToken();
    const isCurrent = () => check === latestCheck.current && savedToken() === token;

    try {
      if (!token) {
        setUser(null);
        setUnreachable(false);
        return null;
      }
      const { data } = await api.get("/me", { timeout: 10000 });
      const { email, role } = data ?? {};
      if (typeof email !== "string" || (role !== "USER" && role !== "ADMIN")) throw new Error("Invalid session response");
      if (!isCurrent()) return null;
      setUnreachable(false);
      // Keep the same object when nothing changed, so pages don't redraw.
      setUser((previous) => (previous?.email === email && previous.role === role ? previous : { email, role }));
      return { email, role };
    } catch (error) {
      if (!isCurrent()) return null;
      const status = errorStatus(error);
      if (status === 401 || status === 403) {
        forgetToken();
        setUser(null);
        setUnreachable(false);
      } else {
        setUnreachable(true); // the token, and anyone already signed in, are kept
      }
      return null;
    } finally {
      if (check === latestCheck.current) setLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    latestCheck.current += 1; // a check still running must not sign the person back in
    forgetToken();
    setUser(null);
    setUnreachable(false);
    setLoading(false);
  }, []);

  useEffect(() => {
    void refreshSession();

    // Signing in or out in another tab.
    const onStorage = (event: StorageEvent) => {
      if (event.key === "token" || event.key === null) void refreshSession();
    };
    const onCheck = () => void refreshSession();

    // A 401 from any request means the login may have expired. Ask /me before
    // signing anyone out, because one endpoint can refuse for its own reasons.
    const interceptor = api.interceptors?.response?.use(undefined, (error: unknown) => {
      const url = String((error as { config?: { url?: string } } | null)?.config?.url ?? "");
      if (errorStatus(error) === 401 && savedToken() && !/\/(me|signin|signup)$/.test(url)) void refreshSession();
      return Promise.reject(error);
    });

    window.addEventListener("storage", onStorage);
    window.addEventListener(SESSION_CHECK_EVENT, onCheck);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener(SESSION_CHECK_EVENT, onCheck);
      if (interceptor !== undefined) api.interceptors.response.eject(interceptor);
    };
  }, [refreshSession]);

  const value = useMemo(() => ({ user, loading, unreachable, refreshSession, logout }), [user, loading, unreachable, refreshSession, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
