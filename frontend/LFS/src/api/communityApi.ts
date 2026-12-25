import { SESSION_CHECK_EVENT } from "../auth/sessionEvents";

/* Every request the community board makes goes through requestJson below. */

export const LOST_ITEMS_PATH = "/api/items/lostitems"; // public GET
export const ADD_LOST_ITEM_PATH = "/api/items/add_lost_item"; // ROLE_USER POST
export const PAGE_SIZE = 12;

/*
 * ADAPT: these are assumed – change them here if your backend differs.
 *
 *   GET  /api/items/returneditems?page=0&size=5   public, newest first
 *        Lost posts whose item was found and confirmed by the owner.
 *        Same shape as lostitems, plus: returnedAt, ownerName, finderName, and
 *        canComment (true only when the signed-in user is that owner or finder).
 *   GET  /api/items/{id}/comments                 public
 *        [{ id, text, authorName, authorRole: "OWNER" | "FINDER", createdAt }]
 *   POST /api/items/{id}/comments  { "text": "…" }
 *        The backend must refuse anyone but the item's owner and finder.
 */
export const RETURNED_ITEMS_PATH = "/api/items/returneditems";
/*
 *   GET  /api/items/my_found_items       the signed-in owner's posts that someone found
 *   POST /api/items/{id}/confirm_found   "it's mine": answers with the finder's phone number
 *   POST /api/items/{id}/reject_found    "not mine": the post goes back on the board
 */
const FOUND_NOTICES_PATH = "/api/items/my_found_items";
const confirmPath = (id: string) => `/api/items/${encodeURIComponent(id)}/confirm_found`;
const rejectPath = (id: string) => `/api/items/${encodeURIComponent(id)}/reject_found`;
export const commentsPath = (itemId: string) => `/api/items/${encodeURIComponent(itemId)}/comments`;

const TOKEN_STORAGE_KEY = "token";

/* ───────────────────────────── URL handling ───────────────────────────── */

/**
 * Joins VITE_API_URL and a path that always starts with "/api/…" without
 * ever producing "/api/api/…" or dropping "/api".
 *   VITE_API_URL=http://localhost:8080      → http://localhost:8080/api/items/lostitems
 *   VITE_API_URL=http://localhost:8080/api  → http://localhost:8080/api/items/lostitems
 *   VITE_API_URL unset (Vite proxy)         → /api/items/lostitems
 */
export function buildApiUrl(path: string): string {
  const base = String(import.meta.env.VITE_API_URL ?? "")
    .trim()
    .replace(/\/+$/, "");
  const clean = path.startsWith("/") ? path : `/${path}`;
  if (!base) return clean;
  if (/\/api$/i.test(base) && /^\/api(\/|$)/i.test(clean)) {
    return base + clean.slice(4);
  }
  return base + clean;
}

/* ───────────────────────────── Errors + fetch ─────────────────────────── */

export class ApiError extends Error {
  status: number;
  body: unknown;
  constructor(status: number, message: string, body?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.body = body;
  }
}

type RequestOptions = {
  method?: "GET" | "POST";
  body?: unknown;
  signal?: AbortSignal;
  /** Attach the signed-in user's JWT. Never needed for the public list. */
  auth?: boolean;
};

function readToken(): string | null {
  try {
    return window.localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export async function requestJson<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = "GET", body, signal, auth = false } = options;
  const headers: Record<string, string> = { Accept: "application/json" };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (auth) {
    const token = readToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(buildApiUrl(path), {
    method,
    headers,
    credentials: "include",
    body: body === undefined ? undefined : JSON.stringify(body),
    signal,
  });

  const text = await response.text();
  let parsed: unknown = null;
  if (text) {
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = text;
    }
  }

  if (!response.ok) {
    if (response.status === 401 && auth) window.dispatchEvent(new Event(SESSION_CHECK_EVENT));
    const message =
      parsed && typeof parsed === "object" && "message" in parsed
        ? String((parsed as { message: unknown }).message)
        : `Request failed (${response.status})`;
    throw new ApiError(response.status, message, parsed);
  }
  return parsed as T;
}

/* ─────────────────────────────── Types ────────────────────────────────── */

/** Only public details – no owner name, e-mail or other personal data. */
export type LostItem = {
  id: string;
  name: string;
  description: string;
  /** Day the item was lost (date only, e.g. 2026-03-04). */
  dateLost: string | null;
  /** When the post was published (ISO date-time). */
  publishedAt: string | null;
  status: string;
  /** The next four are only set on returned items. */
  returnedAt: string | null;
  ownerName: string | null;
  finderName: string | null;
  canComment: boolean;
  /** Photo address, when the backend sends one. */
  imageUrl: string | null;
  /** What the owner offers the finder: an amount or a gift. */
  reward: string | null;
};

/** Tells an owner that someone may have found their item. */
export type FoundNotice = {
  id: string;
  itemName: string;
  reward: string | null;
  ownPhoto: string | null;
  finderPhoto: string | null;
  finderName: string | null;
  foundDate: string | null;
  foundTime: string | null;
  foundPlace: string | null;
  note: string | null;
  confirmed: boolean;
  /** Only sent by the backend after the owner has confirmed. */
  finderPhone: string | null;
};

export type ItemComment = {
  id: string;
  text: string;
  author: string;
  role: "owner" | "finder";
  createdAt: string | null;
};

export type LostItemsPage = {
  items: LostItem[];
  page: number;
  totalPages: number;
  totalElements: number;
  hasMore: boolean;
};

export type CreateLostItemInput = {
  itemName: string;
  itemDescription: string;
  dateLost: string; // yyyy-MM-dd
};

/* ──────────────────────────── Normalisation ───────────────────────────── */

type Raw = Record<string, unknown>;

/** ADAPT: first matching key wins. Add your real response field names here. */
const FIELD_ALIASES = {
  id: ["id", "itemId", "item_id"],
  name: ["itemName", "name", "title"],
  description: ["itemDescription", "description"],
  dateLost: ["dateLost", "itemLostDate", "lostDate", "dateOfLoss", "date_lost"],
  publishedAt: ["publishedAt", "itemPublishedDate", "publishedDate", "publicationDate", "datePublished", "createdAt", "postedAt"],
  status: ["itemStatus", "status"],
  returnedAt: ["returnedAt", "dateReturned", "returnedDate", "completedAt"],
  imageUrl: ["imageUrl", "itemImageUrl", "photoUrl", "image", "itemImage"],
  reward: ["itemReward", "reward"],
} as const;

function pick(raw: Raw, keys: readonly string[]): unknown {
  for (const key of keys) {
    const value = raw[key];
    if (value !== undefined && value !== null && value !== "") return value;
  }
  return undefined;
}

function textOrNull(value: unknown): string | null {
  return value === undefined || value === null ? null : String(value).trim() || null;
}

/** Older rows have no itemName – derive a readable title from the description. */
export function deriveTitle(description: string): string {
  const flat = description.replace(/\s+/g, " ").trim();
  if (!flat) return "Untitled lost item";
  const firstSentence = flat.split(/(?<=[.!?])\s/)[0];
  const words = firstSentence.split(" ").slice(0, 7).join(" ");
  const trimmed = words.length > 60 ? `${words.slice(0, 57).trimEnd()}…` : words;
  return trimmed.length < firstSentence.length ? `${trimmed.replace(/[.,;:!?]$/, "")}…` : trimmed;
}

/** A name to show, or null. An email address is contact information, so it is never shown. */
function publicName(value: unknown): string | null {
  return typeof value === "string" && value.trim() && !value.includes("@") ? value.trim() : null;
}

/** Accepts full addresses, data: images and paths on the API server. */
function toImageUrl(value: unknown): string | null {
  if (typeof value !== "string") return null;
  if (/^(https?:\/\/|data:image\/)/i.test(value)) return value;
  return /^\/(?!\/)/.test(value) ? buildApiUrl(value) : null;
}

export function normalizeLostItem(raw: Raw, index: number): LostItem {
  const description = String(pick(raw, FIELD_ALIASES.description) ?? "").trim();
  const name = String(pick(raw, FIELD_ALIASES.name) ?? "").trim();
  const dateLost = pick(raw, FIELD_ALIASES.dateLost);
  const publishedAt = pick(raw, FIELD_ALIASES.publishedAt);
  const id = pick(raw, FIELD_ALIASES.id);
  return {
    id: id !== undefined ? String(id) : `item-${index}`,
    name: name || deriveTitle(description),
    description,
    dateLost: dateLost !== undefined ? String(dateLost) : null,
    publishedAt: publishedAt !== undefined ? String(publishedAt) : null,
    status: String(pick(raw, FIELD_ALIASES.status) ?? "LOST"),
    returnedAt: pick(raw, FIELD_ALIASES.returnedAt) !== undefined ? String(pick(raw, FIELD_ALIASES.returnedAt)) : null,
    ownerName: publicName(raw.ownerName),
    finderName: publicName(raw.finderName),
    canComment: raw.canComment === true,
    imageUrl: toImageUrl(pick(raw, FIELD_ALIASES.imageUrl)),
    reward: textOrNull(pick(raw, FIELD_ALIASES.reward)),
  };
}

/* ───────────────────────────── Endpoints ──────────────────────────────── */

/**
 * GET /api/items/lostitems?page=0&size=12
 * Accepts either a Spring `Page` ({ content, number, totalPages, totalElements })
 * or a plain array (older, un-paginated response).
 */
type PageArgs = { page: number; size?: number; signal?: AbortSignal };

export function fetchLostItems(args: PageArgs): Promise<LostItemsPage> {
  return fetchItems(LOST_ITEMS_PATH, args);
}

/** There is no address for a single item, so this looks through a list for it. */
async function findItem(path: string, id: string, signal?: AbortSignal): Promise<LostItem | null> {
  for (let page = 0; page < 20; page++) {
    const data = await fetchItems(path, { page, size: 50, signal });
    const item = data.items.find((entry) => entry.id === id);
    if (item) return item;
    if (!data.hasMore) break;
  }
  return null;
}

export function fetchLostItem(id: string, signal?: AbortSignal): Promise<LostItem | null> {
  return findItem(LOST_ITEMS_PATH, id, signal);
}

export function fetchReturnedItem(id: string, signal?: AbortSignal): Promise<LostItem | null> {
  return findItem(RETURNED_ITEMS_PATH, id, signal);
}

export function fetchReturnedItems(args: PageArgs): Promise<LostItemsPage> {
  return fetchItems(RETURNED_ITEMS_PATH, args);
}

async function fetchItems(path: string, args: PageArgs): Promise<LostItemsPage> {
  const { page, size = PAGE_SIZE, signal } = args;
  const data = await requestJson<unknown>(`${path}?page=${page}&size=${size}`, { signal });

  if (Array.isArray(data)) {
    const items = data.map((row, i) => normalizeLostItem(row as Raw, i));
    return { items, page: 0, totalPages: 1, totalElements: items.length, hasMore: false };
  }

  const pageObj = (data && typeof data === "object" ? data : {}) as Raw;
  // A web page or anything else that isn't a list means the address is wrong.
  if (!Array.isArray(pageObj.content)) throw new ApiError(502, "Unexpected response");
  const content = pageObj.content as Raw[];
  const items = content.map((row, i) => normalizeLostItem(row, page * size + i));
  const number = typeof pageObj.number === "number" ? pageObj.number : page;
  const totalPages = typeof pageObj.totalPages === "number" ? pageObj.totalPages : 1;
  const totalElements = typeof pageObj.totalElements === "number" ? pageObj.totalElements : items.length;
  const last = typeof pageObj.last === "boolean" ? pageObj.last : number + 1 >= totalPages;
  return { items, page: number, totalPages, totalElements, hasMore: !last };
}

/**
 * POST /api/items/add_lost_item  (requires ROLE_USER)
 * The poster is NOT sent: the backend derives it from the JWT principal.
 */
export async function createLostItem(input: CreateLostItemInput, signal?: AbortSignal): Promise<void> {
  await requestJson<unknown>(ADD_LOST_ITEM_PATH, {
    method: "POST",
    auth: true,
    signal,
    body: {
      itemName: input.itemName.trim(),
      itemDescription: input.itemDescription.trim(),
      dateLost: input.dateLost, // ADAPT if AddItemDTO names it differently
    },
  });
}

function normalizeNotice(raw: Raw): FoundNotice {
  const confirmed = raw.confirmed === true;
  return {
    id: String(raw.id ?? ""),
    itemName: textOrNull(raw.itemName) ?? "Item",
    reward: textOrNull(raw.itemReward),
    ownPhoto: toImageUrl(raw.imageUrl),
    finderPhoto: toImageUrl(raw.foundImageUrl),
    finderName: publicName(raw.finderName),
    foundDate: textOrNull(raw.itemFoundDate),
    foundTime: textOrNull(raw.itemFoundTime),
    foundPlace: textOrNull(raw.itemFoundPlace),
    note: textOrNull(raw.itemFoundNote),
    confirmed,
    finderPhone: confirmed ? textOrNull(raw.finderPhone) : null,
  };
}

export async function fetchFoundNotices(signal?: AbortSignal): Promise<FoundNotice[]> {
  const data = await requestJson<unknown>(FOUND_NOTICES_PATH, { auth: true, signal });
  return Array.isArray(data) ? (data as Raw[]).map(normalizeNotice).filter((notice) => notice.id) : [];
}

export async function confirmFound(id: string): Promise<FoundNotice> {
  return normalizeNotice(await requestJson<Raw>(confirmPath(id), { method: "POST", auth: true }));
}

export async function rejectFound(id: string): Promise<void> {
  await requestJson<unknown>(rejectPath(id), { method: "POST", auth: true });
}

/** Only the owner and the finder speak here, so a comment from anyone else gives null. */
function normalizeComment(raw: Raw, index: number): ItemComment | null {
  const role = String(pick(raw, ["authorRole", "role"]) ?? "").toLowerCase();
  const text = String(pick(raw, ["text", "comment", "content", "message", "body"]) ?? "").trim();
  if ((role !== "owner" && role !== "finder") || !text) return null;
  const createdAt = pick(raw, ["createdAt", "postedAt", "publishedAt", "date"]);
  return {
    id: String(pick(raw, ["id", "commentId"]) ?? `comment-${index}`),
    text,
    author: publicName(pick(raw, ["authorName", "displayName", "author"])) ?? (role === "owner" ? "The owner" : "The finder"),
    role,
    createdAt: createdAt !== undefined ? String(createdAt) : null,
  };
}

/** Oldest first, so a thread reads from top to bottom. */
export async function fetchComments(itemId: string, signal?: AbortSignal): Promise<ItemComment[]> {
  const data = await requestJson<unknown>(commentsPath(itemId), { signal });
  const rows = Array.isArray(data) ? data : (data as Raw | null)?.content;
  if (!Array.isArray(rows)) return [];
  return (rows as Raw[])
    .map(normalizeComment)
    .filter((comment) => comment !== null)
    .sort((a, b) => timeOf(a.createdAt) - timeOf(b.createdAt));
}

export async function createComment(itemId: string, text: string): Promise<void> {
  await requestJson<unknown>(commentsPath(itemId), { method: "POST", auth: true, body: { text: text.trim() } });
}

function timeOf(value: string | null): number {
  const time = value ? new Date(value).getTime() : NaN;
  return Number.isNaN(time) ? 0 : time;
}

export function newestFirst(items: LostItem[]): LostItem[] {
  return [...items].sort((a, b) => timeOf(b.publishedAt) - timeOf(a.publishedAt));
}

/** Best-effort extraction of per-field messages from a 400 response. */
export function extractFieldErrors(error: unknown): Record<string, string> {
  if (!(error instanceof ApiError) || !error.body || typeof error.body !== "object") return {};
  const body = error.body as Raw;
  const source = (body.errors ?? body.fieldErrors ?? body.violations) as unknown;
  const out: Record<string, string> = {};
  if (source && !Array.isArray(source) && typeof source === "object") {
    for (const [key, value] of Object.entries(source as Raw)) out[key] = String(value);
  } else if (Array.isArray(source)) {
    for (const entry of source as Raw[]) {
      const field = entry.field ?? entry.name;
      const message = entry.defaultMessage ?? entry.message;
      if (field && message) out[String(field)] = String(message);
    }
  }
  return out;
}

export function friendlyError(error: unknown): string {
  if (error instanceof ApiError) {
    // The server's own wording can expose internals, so it is never shown.
    if (error.status === 401) return "Your session has ended. Please log in again.";
    if (error.status === 403) return "Your account isn’t allowed to do that.";
    if (error.status === 429) return "That was a lot of requests. Wait a moment and try again.";
    if (error.status >= 500) return "The board is having trouble right now. Please try again in a moment.";
    return "That didn’t work. Check what you entered and try again.";
  }
  if (error instanceof TypeError) return "We couldn’t reach the server. Check your connection and try again.";
  return "Something went wrong. Please try again.";
}

export function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === "AbortError";
}
