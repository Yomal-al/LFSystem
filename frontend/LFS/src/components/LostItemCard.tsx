import { memo } from "react";
import type { LostItem } from "../api/communityApi";
import { escapeRegExp, formatDate, formatRelative, shortDay, tokenize } from "../api/communityFormat";
import { ItemPicture } from "./community/ItemPicture";

function Highlight({ text, query }: { text: string; query: string }) {
  const tokens = tokenize(query);
  if (tokens.length === 0) return <>{text}</>;
  const pattern = new RegExp(`(${tokens.map(escapeRegExp).join("|")})`, "gi");
  // With a capture group, split() puts every match at an odd index.
  return (
    <>
      {text.split(pattern).map((part, index) =>
        index % 2 === 1 ? <mark key={index}>{part}</mark> : <span key={index}>{part}</span>,
      )}
    </>
  );
}

type CardProps = { item: LostItem; query?: string; onOpen: (item: LostItem) => void };

export const LostItemCard = memo(function LostItemCard({ item, query = "", onOpen }: CardProps) {
  return (
    <article className="lf-cm-card">
      <ItemPicture item={item} />
      <div className="lf-cm-card-text">
        <h3 className="lf-cm-card-title">
          <button type="button" className="lf-cm-open" onClick={() => onOpen(item)}>
            <Highlight text={item.name} query={query} />
          </button>
        </h3>
        <p className="lf-cm-card-desc">
          <Highlight text={item.description || "No description was given."} query={query} />
        </p>
        <p className="lf-cm-card-when">
          <span>{item.dateLost ? `Lost ${formatDate(item.dateLost)}` : "Date lost not given"}</span>
          {item.publishedAt && <span>Posted {formatRelative(item.publishedAt).toLowerCase()}</span>}
        </p>
      </div>
    </article>
  );
});

/** A paper "LOST" notice, for the newest posts. */
export const LostPoster = memo(function LostPoster({ item, onOpen }: { item: LostItem; onOpen: (item: LostItem) => void }) {
  return (
    <article className="lf-cm-poster">
      <p className="lf-cm-poster-word">LOST</p>
      <ItemPicture item={item} />
      <h3>
        <button type="button" className="lf-cm-open" onClick={() => onOpen(item)}>{item.name}</button>
      </h3>
      <p className="lf-cm-poster-text">{item.description || "No description was given."}</p>
      {item.dateLost && <p className="lf-cm-poster-date">Missing since {shortDay(item.dateLost)}</p>}
    </article>
  );
});
