import { memo, useId, useMemo, useState, type FormEvent } from "react";
import { ApiError, friendlyError, type LostItem } from "../../api/communityApi";
import { formatRelative, shortDay, tokenize } from "../../api/communityFormat";
import { useComments, useReturnedItems } from "../../api/useReturnedItems";
import { matchesQuery } from "../../api/useLostItems";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Skeleton } from "../ui/skeleton";
import { ItemPicture } from "./ItemPicture";

const COMMENTS_SHOWN = 2;
const COMMENT_MAX = 300;

type PanelProps = { query: string; onOpen: (item: LostItem) => void };

/** Posts that ended well: found, handed over, done. Only the owner and the finder comment. */
export const ReturnedPanel = memo(function ReturnedPanel({ query, onOpen }: PanelProps) {
  const returned = useReturnedItems();
  const tokens = useMemo(() => tokenize(query), [query]);
  const items = returned.items.filter((item) => matchesQuery(item, tokens));

  return (
    <aside className="lf-cm-returned" aria-labelledby="lf-cm-returned-title">
      <h2 id="lf-cm-returned-title">Returned items</h2>

      {returned.status === "loading" && (
        <div className="lf-cm-returned-loading" aria-busy="true" aria-label="Loading returned items">
          {[0, 1, 2].map((key) => (
            <div key={key}>
              <div>
                <Skeleton width="70%" height={18} />
                <Skeleton width="45%" height={14} />
              </div>
            </div>
          ))}
        </div>
      )}

      {returned.status === "missing" && <p className="lf-cm-returned-note">Returned items will show here once they are switched on.</p>}

      {returned.status === "error" && (
        <div className="lf-cm-returned-note" role="alert">
          <p>{returned.error}</p>
          <Button type="button" variant="secondary" size="sm" onClick={() => void returned.reload()}>Try again</Button>
        </div>
      )}

      {returned.status === "ready" && items.length === 0 && (
        <p className="lf-cm-returned-note">
          {tokens.length ? "No returned items match your search." : "Nothing has been returned yet."}
        </p>
      )}

      {returned.status === "ready" && items.length > 0 && (
        <ul className="lf-cm-returned-list">
          {items.map((item) => (
            <ReturnedItem key={item.id} item={item} onOpen={onOpen} />
          ))}
        </ul>
      )}

      {returned.status === "ready" && returned.hasMore && (
        <div className="lf-cm-returned-more">
          {returned.error && <p role="alert">{returned.error}</p>}
          <Button type="button" variant="secondary" loading={returned.loadingMore} onClick={() => void returned.loadMore()}>
            Show more
          </Button>
        </div>
      )}
    </aside>
  );
});

function ReturnedItem({ item, onOpen }: { item: LostItem; onOpen: (item: LostItem) => void }) {
  const { comments, status, add, reload } = useComments(item.id);
  const [showAll, setShowAll] = useState(false);
  const visible = showAll ? comments : comments.slice(-COMMENTS_SHOWN);
  const people = [item.ownerName && `Lost by ${item.ownerName}`, item.finderName && `found by ${item.finderName}`].filter(Boolean).join(", ");

  return (
    <li className="lf-cm-returned-item">
      <div className="lf-cm-returned-top">
        <div>
          <h3>
            <button type="button" className="lf-cm-open" onClick={() => onOpen(item)}>{item.name}</button>
          </h3>
          {item.returnedAt && <p>Returned {shortDay(item.returnedAt)}</p>}
          {people && <p>{people.charAt(0).toUpperCase() + people.slice(1)}</p>}
        </div>
        <ItemPicture item={item} photoOnly />
      </div>

      {status === "error" && (
        <p className="lf-cm-quiet">
          Comments couldn’t load.{" "}
          <button type="button" className="lf-cm-linkbutton" onClick={() => void reload()}>Try again</button>
        </p>
      )}

      {comments.length > COMMENTS_SHOWN && (
        <button type="button" className="lf-cm-linkbutton" aria-expanded={showAll} onClick={() => setShowAll((value) => !value)}>
          {showAll ? "Hide earlier comments" : `Show ${comments.length - COMMENTS_SHOWN} earlier`}
        </button>
      )}

      {visible.length > 0 && (
        <ul className="lf-cm-comments" aria-label={`Comments on ${item.name}`}>
          {visible.map((comment) => (
            <li key={comment.id}>
              <strong>{comment.author}</strong>{" "}
              {!comment.author.startsWith("The ") && <em>{comment.role}</em>} {comment.text}
              {comment.createdAt && <span> {formatRelative(comment.createdAt).toLowerCase()}</span>}
            </li>
          ))}
        </ul>
      )}

      {status === "ready" && item.canComment && <CommentForm item={item} onSend={add} />}
    </li>
  );
}

type FormProps = { item: LostItem; onSend: (text: string) => Promise<void> };

function CommentForm({ item, onSend }: FormProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) {
    return (
      <button type="button" className="lf-cm-linkbutton" aria-label={`Comment on ${item.name}`} onClick={() => setOpen(true)}>
        Add a comment
      </button>
    );
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!text.trim() || sending) return;
    setSending(true);
    setError(null);
    try {
      await onSend(text);
      setText("");
      setOpen(false);
    } catch (e) {
      const expired = e instanceof ApiError && e.status === 401;
      setError(expired ? "Your session has ended. Log in again to comment." : friendlyError(e));
    } finally {
      setSending(false);
    }
  }

  return (
    <form className="lf-cm-comment-form" onSubmit={handleSubmit}>
      <Input
        autoFocus
        aria-label={`Your comment on ${item.name}`}
        placeholder="Write a comment"
        value={text}
        maxLength={COMMENT_MAX}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        onChange={(event) => setText(event.target.value)}
      />
      <Button type="submit" loading={sending} disabled={!text.trim()}>Send</Button>
      {error && <p className="lf-cm-error" id={`${id}-error`} role="alert">{error}</p>}
    </form>
  );
}
