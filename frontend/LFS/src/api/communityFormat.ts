// Formatters are slow to create, so they are made once and shared.
const fullDate = new Intl.DateTimeFormat(undefined, { day: "numeric", month: "short", year: "numeric" });
const dateAndTime = new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" });
const clock = new Intl.DateTimeFormat(undefined, { timeStyle: "short" });
const dayAndMonth = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" });
const relative = new Intl.RelativeTimeFormat(undefined, { numeric: "auto" });

/** Date-only strings (yyyy-MM-dd) must be parsed as LOCAL dates, not UTC. */
export function parseDate(value: string | null | undefined): Date | null {
  if (!value) return null;
  const dateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  const date = dateOnly
    ? new Date(Number(dateOnly[1]), Number(dateOnly[2]) - 1, Number(dateOnly[3]))
    : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** A plain date has no time of day, so showing hours for it would be made up. */
function isPlainDate(value: string | null | undefined): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(value ?? "");
}

export function formatDate(value: string | null | undefined): string {
  const date = parseDate(value);
  if (!date) return "Not given";
  return fullDate.format(date);
}

export function formatDateTime(value: string | null | undefined): string {
  const date = parseDate(value);
  if (!date) return "";
  if (isPlainDate(value)) return fullDate.format(date);
  return dateAndTime.format(date);
}

export function formatRelative(value: string | null | undefined, now: number = Date.now()): string {
  const date = parseDate(value);
  if (!date) return "Date not given";
  const diff = now - date.getTime();
  if (isPlainDate(value)) {
    const days = Math.floor(diff / 86_400_000);
    return days < 30 ? relative.format(-Math.max(0, days), "day") : formatDate(value);
  }
  const minute = 60_000;
  const hour = 60 * minute;
  const day = 24 * hour;
  if (diff < minute) return "Just now";
  if (diff < hour) return relative.format(-Math.floor(diff / minute), "minute");
  if (diff < day) return relative.format(-Math.floor(diff / hour), "hour");
  if (diff < 30 * day) return relative.format(-Math.floor(diff / day), "day");
  return formatDate(value);
}

/** Short day for running text: "19 Dec". */
export function shortDay(value: string | null | undefined): string {
  const date = parseDate(value);
  return date ? dayAndMonth.format(date) : "";
}

/** "14:30:00" as the visitor writes a time, such as "2:30 PM". */
export function formatClock(value: string | null | undefined): string {
  const parts = /^(\d{2}):(\d{2})/.exec(value ?? "");
  return parts ? clock.format(new Date(2000, 0, 1, Number(parts[1]), Number(parts[2]))) : "";
}

/** yyyy-MM-dd for today in the visitor's timezone (used as <input type=date max>). */
export function todayInputValue(): string {
  const d = new Date();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${month}-${day}`;
}

export function tokenize(query: string): string[] {
  return query.toLowerCase().split(/\s+/).filter(Boolean);
}

export function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
