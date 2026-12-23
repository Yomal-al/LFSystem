import type { Role } from "./AuthProvider";

export function homePath(role: Role): string {
  return role === "ADMIN" ? "/admin" : "/app";
}

/** Pages a login may return to. Anything else goes to the dashboard. */
const RETURN_PATHS = ["/community", "/app", "/admin"];

/**
 * Turns a requested address into a path on this site, or null. The address is
 * resolved the way a browser would, so "//evil.com", "/\\evil.com" and
 * "/%09/evil.com" cannot leave the site.
 */
function safePath(value: unknown): string | null {
  if (typeof value !== "string" || !value.startsWith("/")) return null;
  try {
    const url = new URL(value, window.location.origin);
    if (url.origin !== window.location.origin || !RETURN_PATHS.includes(url.pathname)) return null;
    return url.pathname + url.search + url.hash;
  } catch {
    return null;
  }
}

/** Where to go after signing in: ?redirect=…, then the page that asked for a login, then the dashboard. */
export function afterLoginPath(role: Role, location: { search: string; state: unknown }): string {
  const from = (location.state as { from?: unknown } | null)?.from;
  const target =
    safePath(new URLSearchParams(location.search).get("redirect")) ??
    safePath(from && typeof from === "object" ? (from as { pathname?: unknown }).pathname : from);
  const otherDashboard = homePath(role === "ADMIN" ? "USER" : "ADMIN");
  return !target || target.split(/[?#]/)[0] === otherDashboard ? homePath(role) : target;
}
