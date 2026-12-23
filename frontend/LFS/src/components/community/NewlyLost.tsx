import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Pause, Play } from "lucide-react";
import type { LostItem } from "../../api/communityApi";
import { LostPoster } from "../LostItemCard";
import { Skeleton } from "../ui/skeleton";

const SLIDE_EVERY_MS = 4500;

type Props = {
  items: LostItem[];
  loading: boolean;
  onOpen: (item: LostItem) => void;
};

/** Newest posts. Moves on by itself; stops while someone points at it, uses it or pauses it. */
export function NewlyLost({ items, loading, onOpen }: Props) {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLUListElement>(null);
  const [playing, setPlaying] = useState(() => !window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [canSlide, setCanSlide] = useState(false);

  const slide = useCallback((direction: 1 | -1) => {
    const track = trackRef.current;
    const first = track?.children[0] as HTMLElement | undefined;
    const second = track?.children[1] as HTMLElement | undefined;
    if (!track || !first || !second) return;
    const step = second.offsetLeft - first.offsetLeft;
    const end = track.scrollWidth - track.clientWidth;
    let left = track.scrollLeft + direction * step;
    if (direction === 1 && track.scrollLeft >= end - 4) left = 0;
    if (direction === -1 && track.scrollLeft <= 4) left = end;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    track.scrollTo({ left, behavior: calm ? "auto" : "smooth" });
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const measure = () => setCanSlide(track.scrollWidth > track.clientWidth + 4);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(track);
    return () => observer.disconnect();
  }, [items]);

  useEffect(() => {
    if (!playing || !canSlide) return;
    const timer = window.setInterval(() => {
      const section = sectionRef.current;
      if (!section || document.hidden) return;
      if (section.matches(":hover") || section.querySelector(":focus-visible")) return;
      slide(1);
    }, SLIDE_EVERY_MS);
    return () => window.clearInterval(timer);
  }, [playing, canSlide, slide]);

  if (!loading && items.length === 0) return null;

  return (
    <section className="lf-cm-new" ref={sectionRef} aria-labelledby="lf-cm-new-title" aria-roledescription="carousel">
      <div className="lf-cm-section-head">
        <h2 id="lf-cm-new-title">Newly lost</h2>
        {canSlide && (
          <div className="lf-cm-slide-controls">
            <button type="button" className="lf-cm-tool" onClick={() => setPlaying((value) => !value)} aria-label={playing ? "Pause sliding" : "Start sliding"}>
              {playing ? <Pause size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}
            </button>
            <button type="button" className="lf-cm-tool" onClick={() => slide(-1)} aria-label="Previous item">
              <ArrowLeft size={20} aria-hidden="true" />
            </button>
            <button type="button" className="lf-cm-tool" onClick={() => slide(1)} aria-label="Next item">
              <ArrowRight size={20} aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      {loading ? (
        <div className="lf-cm-track" aria-busy="true" aria-label="Loading newly lost items">
          {[0, 1, 2, 3].map((key) => (
            <div className="lf-cm-slide" key={key}><Skeleton height={330} style={{ borderRadius: 2 }} /></div>
          ))}
        </div>
      ) : (
        <ul className="lf-cm-track" ref={trackRef}>
          {items.map((item) => (
            <li className="lf-cm-slide" key={item.id}>
              <LostPoster item={item} onOpen={onOpen} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
