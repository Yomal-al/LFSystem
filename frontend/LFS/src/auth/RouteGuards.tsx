import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "./AuthProvider";

type Role = "USER" | "ADMIN";

function LoadingScreen() {
    return (
        <main
            role="status"
            aria-live="polite"
            className="flex min-h-screen items-center justify-center"
        >
            Loading your session…
        </main>
    );
}

export function RequireAuth() {
    const { user, loading } = useAuth();
    const location = useLocation();

    if (loading) {
        return <LoadingScreen />;
    }

    if (!user) {
        return (
            <Navigate
                to="/login"
                replace
                state={{ from: location.pathname + location.search }}
            />
        );
    }

    return <Outlet />;
}

export function RequireRole({ role }: { role: Role }) {
    const { user, loading } = useAuth();

    if (loading) {
        return <LoadingScreen />;
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    if (user.role !== role) {
        return <Navigate to="/403" replace />;
    }

    return <Outlet />;
}

export function GuestOnly() {
    const { user, loading } = useAuth();

    if (loading) {
        return <LoadingScreen />;
    }

    if (user) {
        return (
            <Navigate
                to={user.role === "ADMIN" ? "/admin" : "/app"}
                replace
            />
        );
    }

    return <Outlet />;
}