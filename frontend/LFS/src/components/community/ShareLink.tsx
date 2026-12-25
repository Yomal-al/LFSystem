import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { useHref } from "react-router-dom";
import { Check, Link2 } from "lucide-react";
import { itemPath } from "../../api/itemLink";
import { Button } from "../ui/button";
import { Input } from "../ui/input";

/** Copies an address that opens this item for anyone, signed in or not. */
export function ShareLink({ itemId }: { itemId: string }) {
  const link = new URL(useHref(itemPath(itemId)), window.location.origin).href;
  const [copied, setCopied] = useState(false);
  const [showLink, setShowLink] = useState(false);
  const field = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2500);
    return () => window.clearTimeout(timer);
  }, [copied]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
    } catch {
      // Some in-app browsers, and sites without https, block the clipboard.
      // Show the link, already selected, and try the older way of copying.
      flushSync(() => setShowLink(true));
      field.current?.focus();
      field.current?.setSelectionRange(0, link.length);
      setCopied(document.execCommand("copy"));
    }
  }

  return (
    <>
      <div className="lf-cm-details-row">
        <p>Share this item</p>
        <Button type="button" variant="secondary" onClick={() => void copy()}>
          {copied ? <Check aria-hidden="true" /> : <Link2 aria-hidden="true" />}
          {copied ? "Link copied" : "Copy link"}
        </Button>
        <span className="lf-cm-visually-hidden" role="status">{copied ? "Link copied" : ""}</span>
      </div>
      {showLink && (
        <div className="lf-cm-share-link">
          <Input ref={field} readOnly value={link} aria-label="Link to this item" />
          {!copied && <p>Your browser blocked the copy button. Copy the link above instead.</p>}
        </div>
      )}
    </>
  );
}
