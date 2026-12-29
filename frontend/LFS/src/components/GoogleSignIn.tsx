import { useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
// @ts-ignore — uses the existing frontend Axios clients
import api from "../../api.js";
import { useAuth } from "../auth/AuthProvider";
import { afterLoginPath } from "../auth/redirect";

type GoogleId = {
    initialize: (options: { client_id: string; callback: (answer: { credential: string }) => void }) => void;
    renderButton: (box: HTMLElement, options: Record<string, unknown>) => void;
};
declare global {
    interface Window { google?: { accounts: { id: GoogleId } } }
}

const CLIENT_ID = String(import.meta.env.VITE_GOOGLE_CLIENT_ID ?? "");
let loading: Promise<void> | null = null;

function loadScript(): Promise<void> {
    loading ??= new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = "https://accounts.google.com/gsi/client";
        script.onload = () => resolve();
        script.onerror = () => {
            loading = null;
            reject(new Error("Google did not load"));
        };
        document.head.append(script);
    });
    return loading;
}

export function GoogleSignIn({ onError }: { onError: (message: string) => void }) {

    const box = useRef<HTMLDivElement>(null);
    const navigate = useNavigate();
    const location = useLocation();
    const { refreshSession } = useAuth();

    async function signIn(credential: string) {
        onError("");
        try {
            const { data } = await api.post("/google", { credential });
            localStorage.setItem("token", data.token);
            const user = await refreshSession();
            if (!user) throw new Error("Session verification failed");
            navigate(afterLoginPath(user.role, location), { replace: true });
        } catch (error) {
            const status = (error as { response?: { status?: number } }).response?.status;
            onError(status === 409
                ? "This email already has a password. Please sign in with your password."
                : "Google sign-in didn’t work. Please try again.");
        }
    }

    // Google keeps one callback, so it always calls the newest signIn.
    const latest = useRef(signIn);
    useEffect(() => { latest.current = signIn; });

    useEffect(() => {
        if (!CLIENT_ID) return;
        let gone = false;
        loadScript()
            .then(() => {
                if (gone || !box.current || !window.google) return;
                window.google.accounts.id.initialize({
                    client_id: CLIENT_ID,
                    callback: ({ credential }) => void latest.current(credential),
                });
                box.current.replaceChildren();
                window.google.accounts.id.renderButton(box.current, {
                    theme: "filled_black",
                    size: "large",
                    text: "continue_with",
                    logo_alignment: "center",
                    locale: "en",
                    width: Math.min(400, box.current.clientWidth), // 400 is Google's limit
                });
            })
            .catch(() => undefined); // email login still works
        return () => { gone = true; };
    }, []);

    // This must stay Google's own, visible button: it ignores clicks when it is hidden or see-through.
    return <div ref={box} className="mx-auto h-10 w-full max-w-[400px] overflow-hidden rounded-[10px] [color-scheme:light]" />;
}
