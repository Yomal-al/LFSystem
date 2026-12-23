import { Navigate, Outlet, useLocation } from "react-router-dom";
import { LoadingScreen } from "../components/LoadingScreen";
import { CannotConnect } from "../components/CannotConnect";
import { useAuth, type Role } from "./AuthProvider";
import { afterLoginPath } from "./redirect";

/*
 * These guards decide what the browser shows. They are not the security
 * boundary: the backend must check the token and role on every request.
 */

export function RequireAuth() {
  const { user, loading, unreachable, refreshSession } = useAuth();
  const location = useLocation();

  if (loading) return <LoadingScreen />;
  if (!user && unreachable) return <CannotConnect onRetry={() => void refreshSession()} />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  return <Outlet />;
}

/** Use inside RequireAuth, which has already waited for the login check. */
export function RequireRole({ role }: { role: Role }) {
  const { user } = useAuth();
  return user?.role === role ? <Outlet /> : <Navigate to="/403" replace />;
}

export function GuestOnly() {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <LoadingScreen />;
  if (user) return <Navigate to={afterLoginPath(user.role, location)} replace />;
  return <Outlet />;
}
