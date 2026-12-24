import type { Role } from "./AuthProvider";

export function homePath(role: Role): string {
  return role === "ADMIN" ? "/admin" : "/community";
}

/** Pages a login may return to. Anything else goes to that role's start page. */
const RETURN_PATHS: Record<Role, string[]> = {
  USER: ["/community", "/report-item"],
  ADMIN: ["/community", "/admin"],
};

/** Someone who logs in to mark an item as found goes back to that item. */
const FOUND_PATH = /^\/found-item\/[\w-]{1,64}$/;

function canReturnTo(path: string, role: Role): boolean {
  return RETURN_PATHS[role].includes(path) || (role === "USER" && FOUND_PATH.test(path));
}

/**
 * Turns a requested address into a path on this site, or null. The address is
 * resolved the way a browser would, so "//evil.com", "/\\evil.com" and
 * "/%09/evil.com" cannot leave the site.
 */
function safePath(value: unknown, role: Role): string | null {
  if (typeof value !== "string" || !value.startsWith("/")) return null;
  try {
    const url = new URL(value, window.location.origin);
    const path = url.pathname.replace(/\/+$/, "");
    if (url.origin !== window.location.origin || !canReturnTo(path, role)) return null;
    return path + url.search + url.hash;
  } catch {
    return null;
  }
}

/** Where to go after signing in: ?redirect=…, then the page that asked for a login, then the start page. */
export function afterLoginPath(role: Role, location: { search: string; state: unknown }): string {
  const from = (location.state as { from?: unknown } | null)?.from;
  return (
    safePath(new URLSearchParams(location.search).get("redirect"), role) ??
    safePath(from && typeof from === "object" ? (from as { pathname?: unknown }).pathname : from, role) ??
    homePath(role)
  );
}
