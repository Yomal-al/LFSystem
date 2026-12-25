/** The address that opens one item on the board, for anyone. */
export function itemPath(id: string): string {
  return `/community?item=${encodeURIComponent(id)}`;
}

/** The item id in such an address. Chat apps sometimes add a full stop to the end of a link. */
export function linkedItemId(search: string): string | null {
  const value = new URLSearchParams(search).get("item") ?? "";
  return /^[\w-]+/.exec(value)?.[0] ?? null;
}
