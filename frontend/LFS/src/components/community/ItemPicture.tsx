import { useState } from "react";
import type { LostItem } from "../../api/communityApi";

type Props = {
  item: LostItem;
  className?: string;
  /** Show nothing, instead of the grey placeholder, when there is no photo. */
  photoOnly?: boolean;
};

export function ItemPicture({ item, className = "", photoOnly = false }: Props) {
  const [broken, setBroken] = useState(false);
  if (item.imageUrl && !broken) {
    return (
      <span className={`lf-cm-pic ${className}`}>
        <img src={item.imageUrl} alt="" loading="lazy" onError={() => setBroken(true)} />
      </span>
    );
  }
  if (photoOnly) return null;
  return <span className={`lf-cm-pic lf-cm-pic--empty ${className}`} aria-hidden="true">LFS</span>;
}
