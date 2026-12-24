import { Fragment, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { ApiError, friendlyError, type FoundNotice } from "../../api/communityApi";
import { formatClock, shortDay } from "../../api/communityFormat";
import { Button } from "../ui/button";

type Props = {
  notices: FoundNotice[];
  onConfirm: (id: string) => Promise<void>;
  onReject: (id: string) => Promise<void>;
  onClose: (id: string) => void;
};

const SHOWN = 2;

/** Shown to an owner, above the board, when someone says they found their item. */
export function FoundNotices({ notices, onConfirm, onReject, onClose }: Props) {
  const [showAll, setShowAll] = useState(false);
  const section = useRef<HTMLElement>(null);

  /** The button that was pressed is gone, so keyboard users continue at the next heading. */
  function focusHeading(index: number) {
    const headings = section.current?.querySelectorAll("h2") ?? [];
    const target = headings[Math.min(index, headings.length - 1)] ?? document.getElementById("lf-cm-lost-title");
    target?.focus();
  }

  if (notices.length === 0) return null;
  const visible = showAll ? notices : notices.slice(0, SHOWN);

  return (
    <section className="lf-cm-finds" ref={section} aria-label="Your items that someone found">
      {visible.map((notice, index) => (
        <Find
          key={notice.id}
          notice={notice}
          onConfirm={onConfirm}
          onReject={onReject}
          onClose={(id) => {
            flushSync(() => onClose(id));
            focusHeading(index);
          }}
        />
      ))}
      {notices.length > visible.length && (
        <button
          type="button"
          className="lf-cm-linkbutton"
          onClick={() => {
            flushSync(() => setShowAll(true));
            focusHeading(SHOWN);
          }}
        >
          Show {notices.length - visible.length} more
        </button>
      )}
    </section>
  );
}

function Photo({ src, label }: { src: string | null; label: string }) {
  const [broken, setBroken] = useState(false);
  return (
    <figure>
      {src && !broken ? (
        <a href={src} target="_blank" rel="noreferrer" aria-label={`Open full size: ${label.toLowerCase()}`}>
          <img src={src} alt={label} onError={() => setBroken(true)} />
        </a>
      ) : (
        <span>No photo</span>
      )}
      <figcaption>{label}</figcaption>
    </figure>
  );
}

function Find({ notice, onConfirm, onReject, onClose }: { notice: FoundNotice } & Omit<Props, "notices">) {
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState<"confirm" | "reject" | null>(null);
  const [error, setError] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  const notMine = useRef<HTMLButtonElement>(null);
  const finder = notice.finderName ?? "The finder";
  const when = [notice.foundDate && shortDay(notice.foundDate), formatClock(notice.foundTime)].filter(Boolean).join(", ");

  async function run(action: "confirm" | "reject") {
    if (busy) return;
    setBusy(action);
    setError("");
    try {
      await (action === "confirm" ? onConfirm : onReject)(notice.id);
      heading.current?.focus();
    } catch (failure) {
      const gone = failure instanceof ApiError && (failure.status === 404 || failure.status === 409);
      setError(gone ? "This was already answered." : friendlyError(failure));
    }
    // The question stays open after a failure, so trying again repeats the same answer.
    setBusy(null);
  }

  function cancel() {
    flushSync(() => setAsking(false));
    notMine.current?.focus();
  }

  return (
    <article className="lf-cm-find">
      <div className="lf-cm-find-photos">
        <Photo src={notice.ownPhoto} label="Your photo" />
        <Photo src={notice.finderPhoto} label="Their photo" />
      </div>

      <div className="lf-cm-find-text">
        <div role="status">
          <h2 ref={heading} tabIndex={-1}>
            {notice.confirmed ? "Get back your " : "Someone may have found your "}
            {lowerFirst(notice.itemName)}
          </h2>
          {notice.confirmed &&
            (notice.finderPhone ? (
              <p className="lf-cm-find-phone">
                Call {notice.finderName ?? "the finder"} to arrange it:{" "}
                <a href={`tel:${notice.finderPhone.replace(/[^\d+]/g, "")}`}>{notice.finderPhone}</a>
              </p>
            ) : (
              <p>The finder’s phone number isn’t available.</p>
            ))}
        </div>

        <dl>
          <div><dt>Found by</dt><dd>{finder}</dd></div>
          {notice.foundPlace && <div><dt>Where</dt><dd>{notice.foundPlace}</dd></div>}
          {when && <div><dt>When</dt><dd>{when}</dd></div>}
          {notice.reward && <div><dt>Your reward</dt><dd>{notice.reward}</dd></div>}
        </dl>
        {notice.note && <p className="lf-cm-find-note" tabIndex={notice.note.length > 300 ? 0 : undefined}>“{notice.note}”</p>}

        {error && <p className="lf-cm-error" role="alert">{error}</p>}

        {notice.confirmed ? (
          <div className="lf-cm-find-actions">
            <Button type="button" variant="secondary" onClick={() => onClose(notice.id)}>Close</Button>
          </div>
        ) : asking ? (
          <Fragment key="ask">
            <p>Put it back on the board? {finder}’s photo and details will be removed.</p>
            <div className="lf-cm-find-actions">
              <Button type="button" loading={busy === "reject"} onClick={() => void run("reject")}>Yes, put it back</Button>
              <Button type="button" variant="secondary" autoFocus disabled={busy !== null} onClick={cancel}>Cancel</Button>
            </div>
          </Fragment>
        ) : (
          <Fragment key="answer">
            <p className="lf-cm-find-hint">Compare the two photos. If you confirm, you’ll see {notice.finderName ? `${notice.finderName}’s` : "the finder’s"} phone number.</p>
            <div className="lf-cm-find-actions">
              <Button type="button" loading={busy === "confirm"} onClick={() => void run("confirm")}>Yes, it’s mine</Button>
              <Button type="button" ref={notMine} variant="secondary" disabled={busy !== null} onClick={() => setAsking(true)}>No, not mine</Button>
            </div>
          </Fragment>
        )}
      </div>
    </article>
  );
}

/** "Brown wallet" → "brown wallet", but "ID card" and "MacBook" stay as they are. */
function lowerFirst(name: string): string {
  return /^[A-Z][a-z]+(\s|$)/.test(name) ? name.charAt(0).toLowerCase() + name.slice(1) : name;
}
