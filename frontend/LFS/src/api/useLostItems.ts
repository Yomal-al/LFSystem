import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { PAGE_SIZE, fetchLostItems, friendlyError, isAbortError, newestFirst, type LostItem } from "./communityApi";
import { formatDate, tokenize } from "./communityFormat";

type Status = "loading" | "ready" | "error";

const NEWEST_COUNT = 10;
const SEARCH_CHUNK = 50;
const SEARCH_MAX_REQUESTS = 8;

/** Each item's searchable text, prepared the first time it is needed. */
const searchText = new WeakMap<LostItem, string>();

export function matchesQuery(item: LostItem, tokens: string[]): boolean {
  if (tokens.length === 0) return true;
  let text = searchText.get(item);
  if (text === undefined) {
    text = [
      item.name,
      item.description,
      item.dateLost && `${item.dateLost} ${formatDate(item.dateLost)}`,
      item.returnedAt && formatDate(item.returnedAt),
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    searchText.set(item, text);
  }
  return tokens.every((token) => text.includes(token));
}

/** The most recent posts, for the sliding row at the top. */
export function useNewestItems() {
  const [items, setItems] = useState<LostItem[]>([]);
  const [status, setStatus] = useState<Status>("loading");
  const controller = useRef<AbortController | null>(null);

  const reload = useCallback(async () => {
    controller.current?.abort();
    const current = new AbortController();
    controller.current = current;
    try {
      const data = await fetchLostItems({ page: 0, size: NEWEST_COUNT, signal: current.signal });
      if (current.signal.aborted) return;
      setItems(newestFirst(data.items).slice(0, NEWEST_COUNT));
      setStatus("ready");
    } catch (error) {
      if (isAbortError(error) || current.signal.aborted) return;
      setStatus((previous) => (previous === "ready" ? previous : "error"));
    }
  }, []);

  useEffect(() => {
    void reload();
    return () => controller.current?.abort();
  }, [reload]);

  return { items, status, reload };
}

type PageData = { items: LostItem[]; page: number; totalPages: number; total: number };

/**
 * Lost items one page at a time. Without a search each page comes from the
 * backend. A search needs every post, so those are collected once and filtered
 * here. A backend that ignores paging and returns everything also works.
 */
export function useLostItems(query: string, pageSize: number = PAGE_SIZE) {
  const [browse, setBrowse] = useState<PageData>({ items: [], page: 0, totalPages: 1, total: 0 });
  const [status, setStatus] = useState<Status>("loading");
  const [error, setError] = useState<string | null>(null);
  const [turning, setTurning] = useState(false);

  const [all, setAll] = useState<LostItem[] | null>(null);
  const [truncated, setTruncated] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [searchTurn, setSearchTurn] = useState({ query: "", page: 0 });
  const searchPage = searchTurn.query === query ? searchTurn.page : 0; // a new search starts at page 1
  const [version, setVersion] = useState(0);

  const controller = useRef<AbortController | null>(null);
  const everything = useRef<LostItem[] | null>(null);

  const load = useCallback(
    async (page: number) => {
      controller.current?.abort();
      const current = new AbortController();
      controller.current = current;
      setTurning(true);
      setError(null);
      try {
        if (!everything.current) {
          const data = await fetchLostItems({ page, size: pageSize, signal: current.signal });
          if (current.signal.aborted) return;
          if (data.items.length > pageSize) {
            everything.current = newestFirst(data.items); // the backend sent the whole list
          } else {
            setBrowse({ items: data.items, page: data.page, totalPages: Math.max(1, data.totalPages), total: data.totalElements });
          }
        }
        if (everything.current) {
          const list = everything.current;
          setBrowse({
            items: list.slice(page * pageSize, (page + 1) * pageSize),
            page,
            totalPages: Math.ceil(list.length / pageSize),
            total: list.length,
          });
        }
        setStatus("ready");
      } catch (e) {
        if (isAbortError(e) || current.signal.aborted) return;
        setError(friendlyError(e));
        setStatus((previous) => (previous === "ready" ? previous : "error"));
      } finally {
        if (controller.current === current) setTurning(false);
      }
    },
    [pageSize],
  );

  useEffect(() => {
    void load(0);
    return () => controller.current?.abort();
  }, [load]);

  const tokens = useMemo(() => tokenize(query), [query]);
  const searching = tokens.length > 0;

  useEffect(() => {
    if (!searching || all) return;
    const current = new AbortController();
    setSearchError(null);
    (async () => {
      const found = new Map<string, LostItem>();
      let more = true;
      for (let page = 0; more && page < SEARCH_MAX_REQUESTS; page += 1) {
        const data = await fetchLostItems({ page, size: SEARCH_CHUNK, signal: current.signal });
        data.items.forEach((item) => found.set(item.id, item));
        more = data.hasMore;
      }
      if (current.signal.aborted) return;
      setTruncated(more);
      setAll([...found.values()]);
    })().catch((e) => {
      if (!isAbortError(e) && !current.signal.aborted) setSearchError(friendlyError(e));
    });
    return () => current.abort();
  }, [searching, all, version]);

  const reload = useCallback(async () => {
    everything.current = null;
    setAll(null);
    setVersion((value) => value + 1);
    await load(0);
  }, [load]);

  const results = useMemo(() => (searching && all ? all.filter((item) => matchesQuery(item, tokens)) : []), [searching, all, tokens]);

  const pageOfResults = useMemo(
    () => results.slice(searchPage * pageSize, (searchPage + 1) * pageSize),
    [results, searchPage, pageSize],
  );

  if (searching) {
    return {
      searching,
      items: pageOfResults,
      page: searchPage,
      totalPages: Math.max(1, Math.ceil(results.length / pageSize)),
      total: results.length,
      status: (all ? "ready" : searchError ? "error" : "loading") as Status,
      error: searchError,
      turning: false,
      truncated,
      goTo: (page: number) => setSearchTurn({ query, page }),
      reload,
    };
  }
  return { searching, ...browse, status, error, turning, truncated: false, goTo: (page: number) => void load(page), reload };
}
