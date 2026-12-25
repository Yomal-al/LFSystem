import { useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { SocialButton } from "../components/socialButton.tsx";
// @ts-ignore — uses the existing frontend Axios client
import api from "../../api.js";
import { useAuth } from "../auth/AuthProvider";
import { afterLoginPath } from "../auth/redirect";
import { Turnstile } from "../components/Turnstile";
import { GoogleSignIn } from "../components/GoogleSignIn";

// Avoids calling /api/api/signin when the Axios base URL already ends in /api.
const SIGN_IN_PATH = /\/api\/?$/.test(String(api.defaults?.baseURL ?? "")) ? "/signin" : "/api/signin";

export default function SignIn() {
    const navigate = useNavigate();
    const location = useLocation();
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);
    const { refreshSession } = useAuth();
    const [humanToken, setHumanToken] = useState("");
    const [check, setCheck] = useState(0);




    async function handleSubmit(event: FormEvent<HTMLFormElement>) {

        event.preventDefault();
        if (busy) return;
        setError("");
        setBusy(true);

        const formData = new FormData(event.currentTarget);
        let newToken = "";



        try {
            const response = await api.post(SIGN_IN_PATH, {
                email: formData.get("email"),
                password: formData.get("password"),
            }, { headers: { "X-Turnstile-Token": humanToken } });

            const token = response.data.token;
            if (typeof token !== "string" || !token) {
                throw new Error("Invalid login response");
            }

            newToken = token;
            localStorage.setItem("token", token);
            const user = await refreshSession();
            if (!user) throw new Error("Session verification failed");

            navigate(afterLoginPath(user.role, location), { replace: true });
        } catch {
            // Remove only what this attempt saved, never an older login that still works.
            if (newToken && localStorage.getItem("token") === newToken) localStorage.removeItem("token");
            setError("Unable to sign in. Check your credentials or connection.");
        } finally {
            setBusy(false);
            setHumanToken("");
            setCheck((count) => count + 1);        }
    }

    return (
        <section className="mx-auto w-full min-w-0 max-w-xl">
            <header>
                <h1 className="text-3xl font-medium leading-tight tracking-[-0.04em] sm:text-4xl lg:text-[42px] lg:leading-[1.05] xl:text-[50px]">
                    Sign in
                </h1>
                <p className="mt-2 text-base leading-snug text-black/60 dark:text-white/55 sm:mt-3 sm:text-xl lg:text-2xl">
                    Check your lost and found reports.
                </p>
            </header>

            <div className="mt-7 grid grid-cols-1 gap-3 sm:mt-10 sm:grid-cols-2 sm:gap-4">
                <GoogleSignIn onError={setError} />
                <SocialButton icon={<AppleIcon />} label="Continue with Apple" />
            </div>

            <div className="my-7 flex items-center gap-3 text-center text-xs font-medium text-black/50 dark:text-white/50 sm:my-9 sm:gap-4 sm:text-sm">
                <span className="h-px min-w-3 flex-1 bg-black/15 dark:bg-white/15" />
                <span>or sign in with email</span>
                <span className="h-px min-w-3 flex-1 bg-black/15 dark:bg-white/15" />
            </div>

            <form className="space-y-4 sm:space-y-5" onSubmit={handleSubmit}>
                <Field
                    id="email"
                    label="Email"
                    type="email"
                    placeholder="you@example.com"
                    autoComplete="email"
                />
                <Field
                    id="password"
                    label="Password"
                    type="password"
                    placeholder="Enter your password"
                    autoComplete="current-password"
                />

                <div className="flex flex-col gap-3 pt-1 text-sm min-[380px]:flex-row min-[380px]:items-center min-[380px]:justify-between">
                    <label className="flex min-h-6 items-center gap-2 text-black/60 dark:text-white/55">
                        <input
                            type="checkbox"
                            className="size-4 shrink-0 rounded-[2px] border-black/25 accent-black dark:accent-white"
                        />
                        <span>Keep me signed in</span>
                    </label>
                    <a
                        href="#"
                        className="min-h-6 self-start font-medium text-black underline underline-offset-2 dark:text-white min-[380px]:self-auto"
                    >
                        Forgot password?
                    </a>
                </div>

                <Turnstile key={check} onToken={setHumanToken} />

                <button
                    type="submit"
                    disabled={busy || !humanToken}
                    className="disabled:cursor-wait disabled:opacity-60 mt-2 flex min-h-12 w-full items-center justify-center rounded-[10px] bg-black px-4 py-3 text-base font-medium text-white transition-colors hover:bg-black/85 dark:bg-white dark:text-black dark:hover:bg-white/85 sm:mt-4 sm:text-lg"
                >
                    {busy ? "Signing in…" : "Sign in"}
                </button>
                {error && <p className="text-sm leading-relaxed text-red-600" role="alert">{error}</p>}
            </form>

            <p className="mt-6 text-center text-sm leading-relaxed text-black/60 dark:text-white/55 sm:mt-8">
                New here?{" "}
                <Link to={`/signup${location.search}`} state={location.state} className="font-medium text-black underline underline-offset-2 dark:text-white">
                    Create an account
                </Link>
            </p>
        </section>
    );
}

function Field({
                   id,
                   label,
                   type,
                   placeholder,
                   autoComplete,
               }: {
    id: string;
    label: string;
    type: string;
    placeholder: string;
    autoComplete?: string;
}) {
    return (
        <div className="min-w-0 space-y-2">
            <label htmlFor={id} className="block text-sm font-medium text-black/75 dark:text-white/75">
                {label}
            </label>
            <input
                id={id}
                name={id}
                type={type}
                placeholder={placeholder}
                autoComplete={autoComplete}
                required
                className="min-h-12 w-full min-w-0 rounded-[10px] border border-black/25 bg-white px-4 py-3 text-base text-black outline-none transition-colors placeholder:text-black/35 focus:border-black dark:border-white/15 dark:bg-white/5 dark:text-white dark:placeholder:text-white/35 dark:focus:border-white"
            />
        </div>
    );
}

function GoogleIcon() {
    return (
        <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09Z" fill="#4285F4" />
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23Z" fill="#34A853" />
            <path d="M5.84 14.1c-.22-.66-.35-1.36-.35-2.1s.13-1.44.35-2.1V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l3.66-2.84Z" fill="#FBBC05" />
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84C6.71 7.3 9.14 5.38 12 5.38Z" fill="#EB4335" />
        </svg>
    );
}

function AppleIcon() {
    return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M17.05 12.54c-.03-3.02 2.47-4.47 2.58-4.54-1.41-2.06-3.6-2.34-4.38-2.37-1.86-.19-3.64 1.1-4.58 1.1-.95 0-2.42-1.07-3.98-1.04-2.05.03-3.94 1.19-4.99 3.02-2.13 3.69-.54 9.16 1.53 12.15 1.01 1.46 2.22 3.1 3.81 3.04 1.53-.06 2.11-.99 3.96-.99s2.37.99 3.99.96c1.65-.03 2.69-1.49 3.69-2.96 1.16-1.69 1.64-3.33 1.66-3.41-.04-.02-3.2-1.23-3.24-4.87ZM14.03 3.66c.84-1.02 1.41-2.43 1.25-3.84-1.21.05-2.68.81-3.55 1.83-.78.9-1.46 2.34-1.28 3.72 1.35.1 2.73-.69 3.58-1.71Z" />
        </svg>
    );
}
