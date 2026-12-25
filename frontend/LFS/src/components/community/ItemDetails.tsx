import type { LostItem } from "../../api/communityApi";
import { formatDate, formatDateTime } from "../../api/communityFormat";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "../ui/dialog";
import { Button } from "../ui/button";
import { ItemPicture } from "./ItemPicture";
import { ShareLink } from "./ShareLink";

type Props = {
  item: LostItem | null;
  onClose: () => void;
  /** Left out for items that are already back with their owner. */
  onFound?: (item: LostItem) => void;
};

export function ItemDetails({ item, onClose, onFound }: Props) {
  return (
    <Dialog open={item !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="lf-cm lf-cm-dialog">
        {item && (
          <>
            <DialogHeader className="lf-cm-dialog-head">
              <DialogTitle className="lf-cm-dialog-title" tabIndex={-1} data-first-focus>{item.name}</DialogTitle>
            </DialogHeader>
            <ItemPicture item={item} className="lf-cm-pic--large" photoOnly />
            <DialogDescription className="lf-cm-details-text">{item.description || "No description was given."}</DialogDescription>
            <dl className="lf-cm-details">
              <div><dt>Lost on</dt><dd>{formatDate(item.dateLost)}</dd></div>
              {item.reward && !item.returnedAt && <div><dt>Reward</dt><dd>{item.reward}</dd></div>}
              {item.returnedAt && <div><dt>Returned on</dt><dd>{formatDate(item.returnedAt)}</dd></div>}
              {!item.returnedAt && item.publishedAt && <div><dt>Posted</dt><dd>{formatDateTime(item.publishedAt)}</dd></div>}
            </dl>
            {onFound && (
              <div className="lf-cm-details-row">
                <p>Did you find it?</p>
                <Button type="button" onClick={() => onFound(item)}>Mark as found</Button>
              </div>
            )}
            <ShareLink itemId={item.id} />
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
