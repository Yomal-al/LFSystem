import { Skeleton } from "../ui/skeleton";

/** Same shape as LostItemCard, so nothing moves when the items arrive. */
export function LoadingCard() {
  return (
    <div className="lf-cm-card">
      <div className="lf-cm-pic" />
      <div className="lf-cm-card-text">
        <Skeleton className="rounded-none" height={38} />
        <Skeleton className="rounded-none" height={18} width="80%" />
        <Skeleton className="rounded-none" height={20} width="45%" />
        <Skeleton className="rounded-none" height={18} width="60%" />
      </div>
    </div>
  );
}
