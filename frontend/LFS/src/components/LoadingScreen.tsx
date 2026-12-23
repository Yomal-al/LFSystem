/** Blank at first; the words only appear if loading takes a noticeable time. */
export function LoadingScreen() {
  return (
    <div role="status" className="grid min-h-screen place-items-center bg-[#f7f6f0] text-[#08241f]">
      <span className="lf-loading-text">Loading…</span>
    </div>
  );
}
