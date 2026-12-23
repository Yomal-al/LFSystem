/** Shown instead of a login form when the server, not the login, is the problem. */
export function CannotConnect({ onRetry }: { onRetry: () => void }) {
  return (
    <main role="alert" className="mx-auto grid min-h-screen max-w-xl content-center justify-items-start gap-4 p-8">
      <h1 className="text-3xl font-semibold">We can’t reach LFS right now</h1>
      <p>You’re still logged in. Check your connection, then try again.</p>
      <button type="button" className="rounded-lg bg-[#08241f] px-5 py-3 font-semibold text-white" onClick={onRetry}>
        Try again
      </button>
    </main>
  );
}
