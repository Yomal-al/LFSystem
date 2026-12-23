import type { CSSProperties, HTMLAttributes } from "react";
import "../../assets/lf-ui.css";

export interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
  width?: CSSProperties["width"];
  height?: CSSProperties["height"];
  /** Round placeholder, for icons and avatars. */
  circle?: boolean;
}

export function Skeleton({ width, height, circle = false, className = "", style, ...props }: SkeletonProps) {
  // Leave the corners alone when the page already sets them (e.g. rounded-full).
  const corners = circle ? "lf-cm-skel--circle" : /\brounded/.test(className) ? "" : "lf-cm-skel--soft";
  return (
    <div
      aria-hidden="true"
      {...props}
      className={["lf-cm-skel", corners, className].filter(Boolean).join(" ")}
      style={{ ...(width !== undefined && { width }), ...(height !== undefined && { height }), ...style }}
    />
  );
}
