import type { LostItem } from "../../api/communityApi";
import { formatDate, formatDateTime } from "../../api/communityFormat";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "../ui/dialog";
import { ItemPicture } from "./ItemPicture";

export function ItemDetails({ item, onClose }: { item: LostItem | null; onClose: () => void }) {
  return (
    <Dialog open={item !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="lf-cm lf-cm-dialog">
        {item && (
          <>
            <DialogHeader className="lf-cm-dialog-head">
              <DialogTitle className="lf-cm-dialog-title">{item.name}</DialogTitle>
            </DialogHeader>
            <ItemPicture item={item} className="lf-cm-pic--large" />
            <DialogDescription className="lf-cm-details-text">{item.description || "No description was given."}</DialogDescription>
            <dl className="lf-cm-details">
              <div><dt>Lost on</dt><dd>{formatDate(item.dateLost)}</dd></div>
              {item.returnedAt && <div><dt>Returned on</dt><dd>{formatDate(item.returnedAt)}</dd></div>}
              {!item.returnedAt && item.publishedAt && <div><dt>Posted</dt><dd>{formatDateTime(item.publishedAt)}</dd></div>}
            </dl>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
