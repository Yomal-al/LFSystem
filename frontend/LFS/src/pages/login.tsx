import { useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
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

            <div className="mt-7 sm:mt-10">
                <GoogleSignIn onError={setError} />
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
