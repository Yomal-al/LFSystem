import { useEffect, useRef } from "react";

type TurnstileApi = {
    render: (box: HTMLElement, options: Record<string, unknown>) => string;
    remove: (id: string) => void;
};
declare global {
    interface Window { turnstile?: TurnstileApi }
}

const SITE_KEY = String(import.meta.env.VITE_TURNSTILE_SITE_KEY ?? "");
const SCRIPT = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
let loading: Promise<void> | null = null;

function loadScript(): Promise<void> {
    loading ??= new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = SCRIPT;
        script.onload = () => resolve();
        script.onerror = () => {
            loading = null; // so a later visit can try again
            reject(new Error("Turnstile did not load"));
        };
        document.head.append(script);
    });
    return loading;
}

/** Cloudflare's human check. Gives a token, or "" when there is no valid one. */
export function Turnstile({ onToken }: { onToken: (token: string) => void }) {
    const box = useRef<HTMLDivElement>(null);

    useEffect(() => {
        let id: string | undefined;
        let gone = false;
        loadScript()
            .then(() => {
                if (gone || !box.current || !window.turnstile) return;
                id = window.turnstile.render(box.current, {
                    sitekey: SITE_KEY,
                    size: "flexible",
                    callback: (token: string) => onToken(token),
                    "expired-callback": () => onToken(""),
                    "error-callback": () => onToken(""),
                });
            })
            .catch(() => onToken(""));
        return () => {
            gone = true;
            if (id) window.turnstile?.remove(id);
        };
    }, [onToken]);

    return <div ref={box} className="min-h-[65px]" />;
}