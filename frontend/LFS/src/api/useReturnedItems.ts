import { useCallback, useEffect, useRef, useState } from "react";
import {
  ApiError,
  createComment,
  fetchComments,
  fetchReturnedItems,
  friendlyError,
  isAbortError,
  type ItemComment,
  type LostItem,
} from "./communityApi";

/** "missing" means the backend has no such public endpoint yet, so it answers 401, 403, 404 or 405. */
type Status = "loading" | "ready" | "error" | "missing";

const RETURNED_PAGE_SIZE = 5;

function failure(error: unknown): { status: Status; message: string } {
  const missing = error instanceof ApiError && [401, 403, 404, 405].includes(error.status);
  return { status: missing ? "missing" : "error", message: friendlyError(error) };
}

export function useReturnedItems() {
  const [items, setItems] = useState<LostItem[]>([]);
  const [status, setStatus] = useState<Status>("loading");
  const [error, setError] = useState<string | null>(null);
  const [next, setNext] = useState<number | null>(null);
  const [loadingMore, setLoadingMore] = useState(false);
  const controller = useRef<AbortController | null>(null);

  const load = useCallback(async (page: number) => {
    controller.current?.abort();
    const current = new AbortController();
    controller.current = current;
    setError(null);
    if (page === 0) setStatus("loading");
    else setLoadingMore(true);
    try {
      const data = await fetchReturnedItems({ page, size: RETURNED_PAGE_SIZE, signal: current.signal });
      if (current.signal.aborted) return;
      setItems((previous) => {
        if (page === 0) return data.items;
        const seen = new Set(previous.map((item) => item.id));
        return [...previous, ...data.items.filter((item) => !seen.has(item.id))];
      });
      setNext(data.hasMore ? page + 1 : null);
      setStatus("ready");
    } catch (e) {
      if (isAbortError(e) || current.signal.aborted) return;
      const result = failure(e);
      setError(result.message);
      if (page === 0) setStatus(result.status);
    } finally {
      if (controller.current === current) setLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    void load(0);
    return () => controller.current?.abort();
  }, [load]);

  return {
    items,
    status,
    error,
    loadingMore,
    hasMore: next !== null,
    loadMore: () => (next !== null ? load(next) : undefined),
    reload: () => load(0),
  };
}

export function useComments(itemId: string) {
  const [comments, setComments] = useState<ItemComment[]>([]);
  const [status, setStatus] = useState<Status>("loading");

  const load = useCallback(
    async (signal?: AbortSignal) => {
      try {
        const data = await fetchComments(itemId, signal);
        if (signal?.aborted) return;
        setComments(data);
        setStatus("ready");
      } catch (e) {
        if (isAbortError(e) || signal?.aborted) return;
        setStatus((previous) => (previous === "ready" ? previous : failure(e).status));
      }
    },
    [itemId],
  );

  useEffect(() => {
    const current = new AbortController();
    void load(current.signal);
    return () => current.abort();
  }, [load]);

  const add = useCallback(
    async (text: string) => {
      await createComment(itemId, text);
      await load();
    },
    [itemId, load],
  );

  return { comments, status, add, reload: () => load() };
}
