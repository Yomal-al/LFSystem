import { useEffect, useState } from "react";
import { Info } from "lucide-react";

const API = String(import.meta.env.VITE_API_URL ?? "").trim().replace(/\/+$/, "");
const SHOW_AFTER_MS = 1500; // an awake server answers faster than this, so nothing is shown
const RETRY_MS = 3000;
const GIVE_UP_MS = 180_000;

type Status = "hidden" | "starting" | "connected" | "failed";

/** True only for real data. Render can answer with a web page while it starts. */
async function serverAnswers(signal: AbortSignal): Promise<boolean> {
  try {
    const response = await fetch(`${API}/items/lostitems?page=0&size=1`, {
      signal: AbortSignal.any([signal, AbortSignal.timeout(90_000)]),
    });
    if (!response.ok) return false;
    const data: unknown = await response.json();
    return Array.isArray(data) || Array.isArray((data as { content?: unknown } | null)?.content);
  } catch {
    return false;
  }
}

/** The "i" button: opens on hover, on keyboard focus, and by tapping on a phone. */
function WhyInfo() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        aria-label="Why is there a wait?"
        aria-expanded={open}
        className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-full text-gray-600 hover:bg-gray-100 hover:text-gray-900"
        onPointerEnter={(event) => event.pointerType === "mouse" && setOpen(true)}
        onPointerLeave={(event) => event.pointerType === "mouse" && setOpen(false)}
        onFocus={(event) => event.currentTarget.matches(":focus-visible") && setOpen(true)}
        onBlur={() => setOpen(false)}
        onClick={(event) => {
          const byMouse = (event.nativeEvent as PointerEvent).pointerType === "mouse";
          setOpen((current) => byMouse || !current);
        }}
        onKeyDown={(event) => event.key === "Escape" && setOpen(false)}
      >
        <Info className="size-5" aria-hidden="true" />
      </button>
      {open && (
        <span className="absolute right-0 bottom-full mb-2 w-72 max-w-full rounded-xl bg-gray-900 px-4 py-3 text-sm text-white shadow-lg">
          <strong className="font-semibold">Why the wait?</strong> This is a portfolio project on a free hosting plan. The server sleeps when nobody is using it, so the first visit has to wake it up. After that, it runs normally.
        </span>
      )}
    </>
  );
}

/** Tells visitors when the free server is waking up, and when it is ready. */
export function ServerStatus() {
  const [status, setStatus] = useState<Status>("hidden");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!API) return;
    const controller = new AbortController();
    const { signal } = controller;
    const started = Date.now();
    let shown = false;
    let hideTimer = 0;

    const showTimer = window.setTimeout(() => {
      shown = true;
      setStatus("starting");
    }, SHOW_AFTER_MS);

    async function connect() {
      while (!signal.aborted) {
        if (await serverAnswers(signal)) {
          if (signal.aborted) return;
          window.clearTimeout(showTimer);
          if (!shown) return;
          setStatus("connected");
          window.dispatchEvent(new Event("lf-server-ready"));
          hideTimer = window.setTimeout(() => setStatus("hidden"), 4000);
          return;
        }
        if (signal.aborted) return;
        if (Date.now() - started > GIVE_UP_MS) {
          setStatus("failed");
          return;
        }
        await new Promise((resolve) => window.setTimeout(resolve, RETRY_MS));
      }
    }
    void connect();

    return () => {
      controller.abort();
      window.clearTimeout(showTimer);
      window.clearTimeout(hideTimer);
    };
  }, [attempt]);

  return (
    <div role="status" className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex justify-center px-4">
      {status !== "hidden" && (
        <div className="pointer-events-auto relative flex max-w-md items-center gap-3 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 shadow-lg">
          {status === "starting" && (
            <>
              <span className="size-4 shrink-0 animate-spin rounded-full border-2 border-gray-300 border-t-gray-900" aria-hidden="true" />
              <span>
                <strong className="font-semibold">Starting the server…</strong> This can take about a minute. You can look around while it connects.
              </span>
              <WhyInfo />
            </>
          )}
          {status === "connected" && (
            <>
              <span className="size-3 shrink-0 rounded-full bg-green-600" aria-hidden="true" />
              <span><strong className="font-semibold">Connected.</strong> Everything is ready to use.</span>
            </>
          )}
          {status === "failed" && (
            <>
              <span>We couldn’t reach the server.</span>
              <button
                type="button"
                className="font-semibold underline underline-offset-4"
                onClick={() => {
                  setStatus("starting");
                  setAttempt((count) => count + 1);
                }}
              >
                Try again
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
