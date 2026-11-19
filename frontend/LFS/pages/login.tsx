"use client";

import { GrainGradient } from "@paper-design/shaders-react";
import type { ReactNode } from "react";

const flowSteps = [
    { no: "01", label: "Reported", text: "Owner posts the lost item." },
    { no: "02", label: "Found", text: "Finder marks it as found." },
    { no: "03", label: "Returned", text: "Item goes back to the owner." },
    { no: "04", label: "Reward", text: "Owner thanks the finder." },
];

export default function AuthSectionOne() {
    return (
        <section className="min-h-screen bg-white p-3 text-black antialiased [font-synthesis:none] dark:bg-[#050505] dark:text-white">
            <div className="grid min-h-[calc(100vh-1.5rem)] gap-6 lg:grid-cols-[0.94fr_1.06fr]">
                <div className="flex min-h-[760px] items-start rounded-md border border-black/20 bg-white px-6 py-12 sm:px-10 dark:border-white/10 dark:bg-[#0a0a0a] lg:min-h-0 lg:px-14 lg:py-28 xl:px-20">
                    <div className="mx-auto w-full max-w-[590px]">
                        <div>
                            <h1 className="text-3xl font-medium tracking-[-0.04em] sm:text-4xl lg:text-[42px] lg:leading-[1.05] xl:text-[50px]">
                                Sign in
                            </h1>
                            <p className="mt-3 text-lg leading-snug text-black/60 dark:text-white/55 sm:text-xl lg:text-2xl">
                                Check your lost and found reports.
                            </p>
                        </div>

                        <div className="mt-12 grid gap-4 sm:grid-cols-2">
                            <SocialButton icon={<GoogleIcon />} label="Continue with Google" />
                            <SocialButton icon={<AppleIcon />} label="Continue with Apple" />
                        </div>

                        <div className="my-10 flex items-center gap-4 text-sm font-medium text-black/50 dark:text-white/50">
                            <span className="h-px flex-1 bg-black/15 dark:bg-white/15" />
                            or sign in with email
                            <span className="h-px flex-1 bg-black/15 dark:bg-white/15" />
                        </div>

                        <form
                            className="space-y-5"
                            onSubmit={(event) => event.preventDefault()}
                        >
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

                            <div className="flex items-center justify-between text-sm">
                                <label className="flex items-center gap-2 text-black/60 dark:text-white/55">
                                    <input
                                        type="checkbox"
                                        className="size-3.5 rounded-[2px] border-black/25 accent-black dark:accent-white"
                                    />
                                    Keep me signed in
                                </label>
                                <a
                                    href="#"
                                    className="font-medium text-black underline underline-offset-2 dark:text-white"
                                >
                                    Forgot password?
                                </a>
                            </div>

                            <button
                                type="submit"
                                className="mt-6 flex h-12 w-full items-center justify-center rounded-[10px] bg-black text-lg font-medium text-white transition-colors hover:bg-black/85 dark:bg-white dark:text-black dark:hover:bg-white/85"
                            >
                                Sign in
                            </button>
                        </form>

                        <p className="mt-8 text-center text-sm text-black/60 dark:text-white/55">
                            New here?{" "}
                            <a
                                href="/signup"
                                className="font-medium text-black underline underline-offset-2 dark:text-white"
                            >
                                Create an account
                            </a>
                        </p>
                    </div>
                </div>

                <div className="relative flex min-h-[720px] overflow-hidden rounded-md bg-[#08241f] p-7 text-white sm:p-12 lg:min-h-0">
                    <style>{`
            @keyframes lfBackgroundShift {
              0%, 100% { filter: hue-rotate(-8deg) saturate(.95); }
              50% { filter: hue-rotate(18deg) saturate(1.08); }
            }
            .lf-background-motion {
              animation: lfBackgroundShift 12s ease-in-out infinite;
            }
            @media (prefers-reduced-motion: reduce) {
              .lf-background-motion {
                animation: none;
              }
            }
          `}</style>

                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 overflow-hidden"
                    >
                        <div className="lf-background-motion absolute inset-0">
                            <GrainGradient
                                speed={1}
                                scale={1}
                                rotation={0}
                                offsetX={0}
                                offsetY={0}
                                softness={0.7}
                                intensity={0.32}
                                noise={0.18}
                                shape="corners"
                                frame={2854.5}
                                colors={["#287764", "#b99c68", "#174a45", "#4a9c84"]}
                                colorBack="#08241f"
                                className="absolute inset-0 bg-[#08241f]"
                            />
                        </div>
                        <div className="absolute inset-0 bg-gradient-to-b from-[#08241f]/10 via-transparent to-[#08241f]/75" />
                    </div>

                    <div className="relative z-10 flex h-full w-full flex-col justify-between gap-16">
                        <header className="max-w-xl">
                            <h2 className="text-4xl font-medium leading-[1.05] tracking-[-0.05em] sm:text-5xl lg:text-[58px]">
                                What’s lost
                                <br />
                                can find its way home.
                            </h2>
                            <p className="mt-5 max-w-lg text-base leading-7 text-emerald-50/75 sm:text-lg">
                                Report an item you’ve lost, mark a discovery as found, and help
                                reconnect it with its owner. When it’s returned, the owner can send a
                                reward to thank the finder.
                            </p>
                        </header>

                        <ol className="mt-auto grid gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
                            {flowSteps.map((step, i) => (
                                <li
                                    key={step.label}
                                    className={`border-t pt-5 ${
                                        i === 2 ? "border-amber-200/70" : "border-white/25"
                                    }`}
                                >
                                    <p
                                        className={`text-sm font-medium ${
                                            i === 2 ? "text-amber-200" : "text-emerald-200/75"
                                        }`}
                                    >
                                        {step.no}
                                    </p>
                                    <p
                                        className={`mt-2 text-3xl font-medium tracking-[-0.03em] sm:text-4xl ${
                                            i === 2 ? "text-amber-200" : "text-white"
                                        }`}
                                    >
                                        {step.label}
                                    </p>
                                    <p className="mt-3 max-w-[200px] text-sm leading-6 text-emerald-50/70">
                                        {step.text}
                                    </p>
                                </li>
                            ))}
                        </ol>
                    </div>
                </div>
            </div>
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
        <div className="space-y-2">
            <label
                htmlFor={id}
                className="block text-sm font-medium text-black/75 dark:text-white/75"
            >
                {label}
            </label>
            <input
                id={id}
                name={id}
                type={type}
                placeholder={placeholder}
                autoComplete={autoComplete}
                required
                className="h-13 w-full rounded-[10px] border border-black/25 bg-white px-4 py-3 text-base text-black outline-none transition-colors placeholder:text-black/35 focus:border-black dark:border-white/15 dark:bg-white/5 dark:text-white dark:placeholder:text-white/35 dark:focus:border-white"
            />
        </div>
    );
}

function SocialButton({ icon, label }: { icon: ReactNode; label: string }) {
    return (
        <button
            type="button"
            className="flex h-11 items-center justify-center gap-2 rounded-[10px] border border-black/25 bg-white px-3 text-sm font-medium text-black transition-colors hover:bg-black/[0.03] dark:border-white/20 dark:bg-white/5 dark:text-white dark:hover:bg-white/10"
        >
            <span className="shrink-0">{icon}</span>
            <span className="whitespace-nowrap">{label}</span>
        </button>
    );
}

function GoogleIcon() {
    return (
        <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
            <path
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09Z"
                fill="#4285F4"
            />
            <path
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23Z"
                fill="#34A853"
            />
            <path
                d="M5.84 14.1c-.22-.66-.35-1.36-.35-2.1s.13-1.44.35-2.1V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l3.66-2.84Z"
                fill="#FBBC05"
            />
            <path
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84C6.71 7.3 9.14 5.38 12 5.38Z"
                fill="#EB4335"
            />
        </svg>
    );
}

function AppleIcon() {
    return (
        <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
        >
            <path d="M17.05 12.54c-.03-3.02 2.47-4.47 2.58-4.54-1.41-2.06-3.6-2.34-4.38-2.37-1.86-.19-3.64 1.1-4.58 1.1-.95 0-2.42-1.07-3.98-1.04-2.05.03-3.94 1.19-4.99 3.02-2.13 3.69-.54 9.16 1.53 12.15 1.01 1.46 2.22 3.1 3.81 3.04 1.53-.06 2.11-.99 3.96-.99s2.37.99 3.99.96c1.65-.03 2.69-1.49 3.69-2.96 1.16-1.69 1.64-3.33 1.66-3.41-.04-.02-3.2-1.23-3.24-4.87ZM14.03 3.66c.84-1.02 1.41-2.43 1.25-3.84-1.21.05-2.68.81-3.55 1.83-.78.9-1.46 2.34-1.28 3.72 1.35.1 2.73-.69 3.58-1.71Z" />
        </svg>
    );
}