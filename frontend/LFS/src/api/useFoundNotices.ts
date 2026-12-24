import { useCallback, useEffect, useRef, useState } from "react";
import { ApiError, confirmFound, fetchFoundNotices, rejectFound, type FoundNotice } from "./communityApi";

const CHECK_EVERY_MS = 60_000;
const DONE_KEY = "lfs-closed-found-notices";

/** Confirmed notices the owner has closed on this device. */
function readClosed(): string[] {
  try {
    const saved = JSON.parse(localStorage.getItem(DONE_KEY) ?? "[]");
    return Array.isArray(saved) ? saved.map(String) : [];
  } catch {
    return [];
  }
}

function saveClosed(ids: string[]) {
  try {
    localStorage.setItem(DONE_KEY, JSON.stringify(ids.slice(-100)));
  } catch {
    // Storage is blocked, so the notice comes back after a reload.
  }
}

/**
 * Finds of the signed-in member's own posts. Checked on arrival, on return to
 * the tab and every minute. `member` is their email, or null for anyone else.
 */
export function useFoundNotices(member: string | null) {
  const [notices, setNotices] = useState<FoundNotice[]>([]);
  const [closed, setClosed] = useState(readClosed);

  const controller = useRef<AbortController | null>(null);

  const check = useCallback(() => {
    if (document.hidden) return;
    controller.current?.abort();
    const current = (controller.current = new AbortController());
    fetchFoundNotices(current.signal)
      .then((next) => !current.signal.aborted && setNotices(next))
      .catch(() => undefined); // the board works without it, and the next check tries again
  }, []);

  useEffect(() => {
    setNotices([]); // never leave the last person's notices for the next one
    if (!member) return;
    check();
    const timer = window.setInterval(check, CHECK_EVERY_MS);
    document.addEventListener("visibilitychange", check);
    return () => {
      controller.current?.abort();
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", check);
    };
  }, [member, check]);

  /** Sends an answer. A check that was already on its way holds the old state, so it is dropped. */
  const answer = useCallback(
    async (send: () => Promise<void>) => {
      try {
        await send();
        controller.current?.abort();
      } catch (error) {
        if (error instanceof ApiError && (error.status === 404 || error.status === 409)) check();
        throw error;
      }
    },
    [check],
  );

  const confirm = useCallback(
    (id: string) =>
      answer(async () => {
        const updated = await confirmFound(id);
        setNotices((all) => all.map((notice) => (notice.id === id ? updated : notice)));
      }),
    [answer],
  );

  const reject = useCallback(
    (id: string) =>
      answer(async () => {
        await rejectFound(id);
        setNotices((all) => all.filter((notice) => notice.id !== id));
      }),
    [answer],
  );

  const close = useCallback((id: string) => {
    setClosed((ids) => {
      const next = [...ids, id];
      saveClosed(next);
      return next;
    });
  }, []);

  return {
    notices: notices.filter((notice) => !(notice.confirmed && closed.includes(notice.id))),
    confirm,
    reject,
    close,
  };
}
