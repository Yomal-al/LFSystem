import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useState,
    type ReactNode,
} from "react";

// @ts-ignore
import api from "../../api.js";

type Role = "USER" | "ADMIN";

type User = {
    email: string;
    role: Role;
};

type AuthContextType = {
    user: User | null;
    loading: boolean;
    refreshSession: () => Promise<User | null>;
    logout: () => void;
};

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    const refreshSession = useCallback(async (): Promise<User | null> => {
        setLoading(true);

        try {
            if (!localStorage.getItem("token")) {
                setUser(null);
                return null;
            }

            // The backend verifies the token and returns the current user.
            const response = await api.get("/me", { timeout: 10000 });

            const { email, role } = response.data;

            if (
                typeof email !== "string" ||
                (role !== "USER" && role !== "ADMIN")
            ) {
                throw new Error("Invalid session response");
            }

            const currentUser: User = { email, role };

            setUser(currentUser);
            return currentUser;
        } catch (error) {
            setUser(null);

            // Preserve the token during temporary network failures.
            if (
                typeof error === "object" &&
                error !== null &&
                "response" in error
            ) {
                const response = error.response as { status?: number };

                if (response.status === 401 || response.status === 403) {
                    localStorage.removeItem("token");
                }
            }

            return null;
        } finally {
            setLoading(false);
        }
    }, []);

    const logout = useCallback(() => {
        localStorage.removeItem("token");
        setUser(null);
    }, []);

    useEffect(() => {
        void refreshSession();

        function handleStorage(event: StorageEvent) {
            if (event.key === "token" || event.key === null) {
                void refreshSession();
            }
        }

        window.addEventListener("storage", handleStorage);

        return () => {
            window.removeEventListener("storage", handleStorage);
        };
    }, [refreshSession]);

    return (
        <AuthContext.Provider
            value={{ user, loading, refreshSession, logout }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error("useAuth must be used inside AuthProvider");
    }

    return context;
}