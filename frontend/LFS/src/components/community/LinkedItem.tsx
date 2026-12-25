import { useEffect, useState, type ReactNode } from "react";
import { fetchLostItem, fetchReturnedItem, friendlyError, isAbortError, type LostItem } from "../../api/communityApi";
import { Button } from "../ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "../ui/dialog";
import { Skeleton } from "../ui/skeleton";
import { ItemDetails } from "./ItemDetails";

const SLOW_AFTER_MS = 5000;

type Props = {
  id: string;
  onClose: () => void;
  onFound: (item: LostItem) => void;
};

type Found = { item: LostItem; returned: boolean };

async function findItem(id: string, signal: AbortSignal): Promise<Found | null> {
  const lost = await fetchLostItem(id, signal);
  if (lost) return { item: lost, returned: false };
  const returned = await fetchReturnedItem(id, signal);
  return returned && { item: returned, returned: true };
}

/** The item from a shared link. It can still be lost, already returned, or gone. */
export function LinkedItem({ id, onClose, onFound }: Props) {
  const [found, setFound] = useState<Found | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [slow, setSlow] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => setSlow(true), SLOW_AFTER_MS);
    setProblem(null);
    setSlow(false);
    findItem(id, controller.signal)
      .then((result) => {
        if (controller.signal.aborted) return;
        if (result) setFound(result);
        else setProblem("missing");
      })
      .catch((error) => {
        if (!isAbortError(error) && !controller.signal.aborted) setProblem(friendlyError(error));
      })
      .finally(() => window.clearTimeout(timer));
    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [id, attempt]);

  if (found) return <ItemDetails item={found.item} onClose={onClose} onFound={found.returned ? undefined : onFound} />;

  if (problem === "missing") {
    return (
      <Message key="missing" title="This item isn’t on the board anymore" onClose={onClose}>
        <DialogDescription className="lf-cm-details-text">It may already be marked as found, or the post was removed.</DialogDescription>
        <div className="lf-cm-dialog-actions">
          <Button type="button" onClick={onClose}>See all lost items</Button>
        </div>
      </Message>
    );
  }

  if (problem) {
    return (
      <Message key="problem" title="We couldn’t open this item" onClose={onClose}>
        <DialogDescription className="lf-cm-details-text">{problem}</DialogDescription>
        <div className="lf-cm-dialog-actions">
          <Button type="button" onClick={() => setAttempt((count) => count + 1)}>Try again</Button>
        </div>
      </Message>
    );
  }

  return (
    <Message key="loading" title="Opening the item…" onClose={onClose}>
      <Skeleton className="rounded-none" height={260} />
      <DialogDescription className="lf-cm-details-text" role="status">
        {slow && "Still loading. The first visit in a while can take about a minute."}
      </DialogDescription>
    </Message>
  );
}

function Message({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="lf-cm lf-cm-dialog">
        <DialogHeader className="lf-cm-dialog-head">
          <DialogTitle className="lf-cm-dialog-title" tabIndex={-1} data-first-focus>{title}</DialogTitle>
        </DialogHeader>
        {children}
      </DialogContent>
    </Dialog>
  );
}
