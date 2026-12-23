import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { LostItem } from "../../api/communityApi";
import { LostItemCard } from "../LostItemCard";

/** 0-based page numbers to show; null is a gap. */
function pageNumbers(page: number, total: number): (number | null)[] {
  if (total <= 7) return Array.from({ length: total }, (_, index) => index);
  const wanted = [...new Set([0, page - 1, page, page + 1, total - 1])].filter((n) => n >= 0 && n < total);
  return wanted.flatMap((n, index) => {
    const gap = index > 0 ? n - wanted[index - 1] : 1;
    if (gap === 2) return [n - 1, n];
    return gap > 2 ? [null, n] : [n];
  });
}

type View = { key: string; page: number; items: LostItem[] };

type Props = {
  items: LostItem[];
  page: number;
  totalPages: number;
  turning: boolean;
  query: string;
  onOpen: (item: LostItem) => void;
  onPage: (page: number) => void;
};

/** One page of cards. A new page slides in while the old one slides out. */
export function PagedItems({ items, page, totalPages, turning, query, onOpen, onPage }: Props) {
  const topRef = useRef<HTMLDivElement>(null);
  const view: View = { key: `${query}|${page}`, page, items };
  const [shown, setShown] = useState<View>(view);
  const [leaving, setLeaving] = useState<{ view: View; direction: "next" | "back" } | null>(null);

  if (shown.key !== view.key) {
    // Slide only when turning pages; a new search simply replaces the list.
    const sameList = shown.key.slice(0, shown.key.lastIndexOf("|")) === query;
    setLeaving(sameList ? { view: shown, direction: page > shown.page ? "next" : "back" } : null);
    setShown(view);
  } else if (shown.items !== items) {
    setShown(view);
  }

  useEffect(() => {
    if (!leaving) return;
    const timer = window.setTimeout(() => setLeaving(null), 480);
    return () => window.clearTimeout(timer);
  }, [leaving]);

  function turnTo(next: number) {
    if (turning || next === page || next < 0 || next >= totalPages) return;
    onPage(next);
    const top = topRef.current?.getBoundingClientRect().top ?? 0;
    if (top < 0) topRef.current?.scrollIntoView({ block: "start" });
  }

  const list = (current: View) =>
    current.items.map((item) => (
      <li key={item.id}>
        <LostItemCard item={item} query={query} onOpen={onOpen} />
      </li>
    ));

  return (
    <div ref={topRef} className="lf-cm-paged">
      <div className="lf-cm-pages" data-turning={turning || undefined} aria-busy={turning}>
        {leaving && (
          <ul key={leaving.view.key} className={`lf-cm-grid lf-cm-leave-${leaving.direction}`} aria-hidden="true" ref={(node) => { node?.setAttribute("inert", ""); }}>
            {list(leaving.view)}
          </ul>
        )}
        <ul key={shown.key} className={`lf-cm-grid ${leaving ? `lf-cm-enter-${leaving.direction}` : ""}`} aria-label="Lost items">
          {list(shown)}
        </ul>
      </div>

      {totalPages > 1 && (
        <nav className="lf-cm-pager" aria-label="Lost item pages">
          <button type="button" className="lf-cm-page-step" onClick={() => turnTo(page - 1)} disabled={page === 0}>
            <ChevronLeft size={20} aria-hidden="true" /> <span>Previous</span>
          </button>
          <ol>
            {pageNumbers(page, totalPages).map((number, index) => (
              <li key={number ?? `gap-${index}`}>
                {number === null ? (
                  <span className="lf-cm-page-gap" aria-hidden="true">…</span>
                ) : (
                  <button
                    type="button"
                    className="lf-cm-page-number"
                    aria-label={`Page ${number + 1}`}
                    aria-current={number === page ? "page" : undefined}
                    onClick={() => turnTo(number)}
                  >
                    {number + 1}
                  </button>
                )}
              </li>
            ))}
          </ol>
          <button type="button" className="lf-cm-page-step" onClick={() => turnTo(page + 1)} disabled={page >= totalPages - 1}>
            <span>Next</span> <ChevronRight size={20} aria-hidden="true" />
          </button>
        </nav>
      )}
    </div>
  );
}
