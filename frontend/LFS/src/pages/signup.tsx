import { useState, type FormEvent, type ReactNode } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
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

                <GoogleSignIn onError={setError} />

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
