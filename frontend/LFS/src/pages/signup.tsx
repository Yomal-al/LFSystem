import { useState, type FormEvent, type ReactNode } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { SocialButton } from "../components/socialButton.tsx";
import { Turnstile } from "../components/Turnstile";
import { GoogleSignIn } from "../components/GoogleSignIn";

// @ts-ignore — uses the existing frontend Axios client
import api from "../../api.js";

export default function SignUp() {

    const navigate = useNavigate();
    const location = useLocation();
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);
    const [humanToken, setHumanToken] = useState("");
    const [check, setCheck] = useState(0);

    async function handleSignUp(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (busy) return;
        setError("");
        setBusy(true);

        const formData = new FormData(event.currentTarget);

        try {
            const signupData = {
                email: formData.get("email"),
                password: formData.get("password"),
                firstName: formData.get("firstName"),
                lastName: formData.get("lastName"),
                mobileNo: formData.get("mobileNo"),
                address: formData.get("address"),
            };

            await api.post("/signup", signupData, { headers: { "X-Turnstile-Token": humanToken } });
            navigate(`/login${location.search}`, { state: location.state });
        } catch {
            setError("Unable to create your account. Check your details or connection.");
        } finally {
            setBusy(false);
            setHumanToken("");
            setCheck((count) => count + 1);
        }
    }

    return (
        <section className="mx-auto w-full min-w-0 max-w-xl">
            <header>
                <h1 className="text-3xl font-medium leading-tight tracking-[-0.04em] sm:text-4xl lg:text-[42px] lg:leading-[1.05] xl:text-[50px]">
                    Create an account
                </h1>
                <p className="mt-2 text-base leading-snug text-black/60 dark:text-white/55 sm:mt-3 sm:text-xl lg:text-2xl xl:text-3xl">
                    Never Lost Anything, Again
                </p>
            </header>

            <form className="mt-6 space-y-4 sm:mt-8 sm:space-y-5" onSubmit={handleSignUp}>
                <FieldBox
                    id="email"
                    label="Email"
                    placeholder="example@domain.com"
                    type="email"
                    autoComplete="email"
                />
                <FieldBox
                    id="password"
                    label="Password"
                    placeholder="Create a password"
                    type="password"
                    autoComplete="new-password"
                />

                <FieldBox
                    id="mobileNo"
                    label="Mobile number"
                    placeholder="Mobile number"
                    type="tel"
                    autoComplete="tel"
                />

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
                    <FieldBox
                        id="firstName"
                        label="First name"
                        placeholder="First name"
                        autoComplete="given-name"
                    />
                    <FieldBox
                        id="lastName"
                        label="Last name"
                        placeholder="Last name"
                        autoComplete="family-name"
                    />
                </div>

                <FieldBox
                    id="address"
                    label="Address"
                    placeholder="Address"
                    autoComplete="street-address"
                />

                    <Turnstile key={check} onToken={setHumanToken} />

                {error && <p className="text-sm leading-relaxed text-red-600" role="alert">{error}</p>}

                <div className="py-1 text-center text-base font-medium text-black/60 dark:text-white/50 sm:py-2 sm:text-xl">
                    or
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
                    <GoogleSignIn onError={setError} />
                    <SocialButton icon={<AppleIcon />} label="Sign up with Apple" />
                </div>

                <div className="space-y-3 pt-1 text-sm leading-relaxed text-black/50 dark:text-white/50 sm:text-[15px]">
                    <CheckboxLine>
                        By creating an account, you agree to our{" "}
                        <a href="#" className="font-medium underline underline-offset-2">Terms and Services</a>
                        {" "}and{" "}
                        <a href="#" className="font-medium underline underline-offset-2">Privacy Policy</a>
                    </CheckboxLine>
                </div>

                <button
                    type="submit"
                    disabled={busy || !humanToken}
                    className="disabled:cursor-wait disabled:opacity-60 mt-2 flex min-h-12 w-full items-center justify-center rounded-[10px] border border-black/40 bg-black px-4 py-3 text-base font-medium text-white transition-colors hover:bg-black/85 dark:border-white/40 dark:bg-white dark:text-black dark:hover:bg-white/85 sm:mt-4 sm:text-lg"
                >
                    {busy ? "Creating account…" : "Create account"}
                </button>

                <p className="pt-1 text-center text-sm leading-relaxed text-black/60 dark:text-white/55 sm:pt-2">
                    Already have an account?{" "}
                    <Link to={`/login${location.search}`} state={location.state} className="font-medium text-black underline underline-offset-2 dark:text-white">
                        Log in
                    </Link>
                </p>
            </form>
        </section>
    );
}

function FieldBox({
                      id,
                      label,
                      placeholder,
                      type = "text",
                      autoComplete,
                  }: {
    id: string;
    label: string;
    placeholder: string;
    type?: string;
    autoComplete?: string;
}) {
    const [value, setValue] = useState("");

    return (
        <label className="flex min-h-14 w-full min-w-0 flex-col items-stretch justify-center gap-1 rounded-[10px] border border-black/25 bg-white px-4 py-2.5 text-sm leading-tight dark:border-white/15 dark:bg-white/5 sm:h-14 sm:flex-row sm:items-center sm:gap-3 sm:py-0 sm:text-base">
            <span className="shrink-0 text-xs font-medium text-black/60 dark:text-white/60 sm:text-sm">{label}</span>
            <input
                id={id}
                name={id}
                type={type}
                placeholder={placeholder}
                autoComplete={autoComplete}
                aria-label={label}
                required
                value={value}
                onChange={(event) => setValue(event.target.value)}
                className="min-h-6 w-full min-w-0 bg-transparent text-base text-black outline-none placeholder:text-black/30 dark:text-white dark:placeholder:text-white/35 sm:flex-1"
            />
        </label>
    );
}

function CheckboxLine({ children }: { children: ReactNode }) {
    return (
        <label className="flex min-h-6 items-start gap-3">
            <input type="checkbox" className="mt-1 size-4 shrink-0 accent-black dark:accent-white" />
            <span>{children}</span>
        </label>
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
