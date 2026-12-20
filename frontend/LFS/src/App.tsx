import { lazy, Suspense } from "react";
import { Navigate, Route, Routes, Link } from "react-router-dom";


import { AuthProvider, useAuth } from "./auth/AuthProvider";
import AuthenticationPage from "./pages/AuthenticationPage";
import {
    GuestOnly,
    RequireAuth,
    RequireRole,
} from "./auth/RouteGuards";

const SignIn = lazy(() => import("./pages/login"));
const SignUp = lazy(() => import("./pages/signup"));

const UserDashboard = lazy(
    () => import("./pages/UserDashboard")
);

const AdminDashboard = lazy(
    () => import("./pages/AdminDashboard")
);

const LandingPage = lazy(() => import("./pages/LandingPage"));

function HomeRedirect() {
    const { user, loading } = useAuth();

    if (loading) {
        return <p role="status">Loading…</p>;
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    return (
        <Navigate
            to={user.role === "ADMIN" ? "/admin" : "/app"}
            replace
        />
    );
}

function ForbiddenPage() {
    return (
        <main className="p-8">
            <h1>403 — Access denied</h1>
            <p>Your account does not have permission to open this page.</p>
            <Link to="/">Return to dashboard</Link>
        </main>
    );
}

function NotFoundPage() {
    return (
        <main className="p-8">
            <h1>404 — Page not found</h1>
            <Link to="/">Return home</Link>
        </main>
    );
}

export default function App() {
    return (
        <AuthProvider>
            <Suspense fallback={<p role="status">Loading page…</p>}>
                <Routes>
                    {/* Entry point */}
                    <Route element={<GuestOnly />}>
                        <Route path="/" element={<LandingPage />} />

                        <Route element={<AuthenticationPage />}>
                            <Route path="/login" element={<SignIn />} />
                            <Route path="/signup" element={<SignUp />} />
                        </Route>
                    </Route>

                    {/* Authenticated routes */}
                    <Route element={<RequireAuth />}>
                        <Route element={<RequireRole role="USER" />}>
                            <Route path="/app" element={<UserDashboard />} />
                        </Route>

                        <Route element={<RequireRole role="ADMIN" />}>
                            <Route path="/admin" element={<AdminDashboard />} />
                        </Route>
                    </Route>

                    {/* Existing URL compatibility */}
                    <Route path="/home" element={<HomeRedirect />} />

                    {/* Error pages */}
                    <Route path="/403" element={<ForbiddenPage />} />
                    <Route path="*" element={<NotFoundPage />} />
                </Routes>
            </Suspense>
        </AuthProvider>
    );
}