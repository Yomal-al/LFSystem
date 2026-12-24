import { memo } from "react";
import type { LostItem } from "../api/communityApi";
import { escapeRegExp, formatRelative, shortDay, tokenize } from "../api/communityFormat";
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

/** The one card used for every lost item, in the sliding row and in the full list. */
export const LostItemCard = memo(function LostItemCard({ item, query = "", onOpen }: CardProps) {
  return (
    <article className="lf-cm-card">
      <ItemPicture item={item} />
      <div className="lf-cm-card-text">
        <h3>
          <button type="button" className="lf-cm-open" onClick={() => onOpen(item)}>
            <span><Highlight text={item.name} query={query} /></span>
          </button>
        </h3>
        <p className="lf-cm-card-desc"><Highlight text={item.description || "No description was given."} query={query} /></p>
        <p className="lf-cm-card-date">{item.dateLost ? `Lost ${shortDay(item.dateLost)}` : "Date lost not given"}</p>
        {item.reward && <p className="lf-cm-card-reward">Reward: {item.reward}</p>}
        {item.publishedAt && <p className="lf-cm-card-posted">Posted {formatRelative(item.publishedAt).toLowerCase()}</p>}
      </div>
    </article>
  );
});
