/** Small helpers shared by the "lost" and "found" forms. */

/** Today in the person's own time zone, as yyyy-MM-dd. */
export function today(): string {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60_000).toISOString().slice(0, 10);
}

export function errorStatus(error: unknown): number | undefined {
  return (error as { response?: { status?: number } } | null)?.response?.status;
}

export function submitMessage(error: unknown): string {
  const status = errorStatus(error);
  if (status === undefined) return "We couldn’t reach the server. Check your connection and try again.";
  if (status === 401) return "Your login has ended. Log in again to send your report.";
  if (status === 403) return "Your account isn’t allowed to do this.";
  if (status === 413) return "That photo is too large. Choose a smaller one.";
  return "Your report couldn’t be saved. Please try again in a moment.";
}

export const DRAFT_MESSAGE =
  "Your login had ended, so your report wasn’t sent. We kept your text. Add the photo again, then submit.";

/** Keeps the text (a photo can't be stored) if the login ends while sending. */
export function saveDraft(key: string, text: Record<string, string>) {
  try {
    sessionStorage.setItem(key, JSON.stringify(text));
  } catch {
    // Storage is blocked, so the text can't be kept.
  }
}

/** Reads the saved text once, then forgets it. */
export function takeDraft(key: string): Record<string, unknown> | null {
  try {
    const draft = JSON.parse(sessionStorage.getItem(key) ?? "null");
    sessionStorage.removeItem(key);
    return draft && typeof draft === "object" ? draft : null;
  } catch {
    return null;
  }
}
