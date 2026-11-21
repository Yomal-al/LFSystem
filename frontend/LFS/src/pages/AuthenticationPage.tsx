"use client";

import { GrainGradient } from "@paper-design/shaders-react";
import { Outlet } from "react-router-dom";

const flowSteps = [
    { no: "01", label: "Reported", text: "Owner posts the lost item." },
    { no: "02", label: "Found", text: "Finder marks it as found." },
    { no: "03", label: "Returned", text: "Item goes back to the owner." },
    { no: "04", label: "Reward", text: "Owner thanks the finder." },
];

export default function AuthenticationPage() {
    return (
        <section className="min-h-screen bg-white p-3 text-black antialiased [font-synthesis:none] dark:bg-[#050505] dark:text-white">
            <div className="grid min-h-[calc(100vh-1.5rem)] gap-6 lg:grid-cols-[0.94fr_1.06fr]">
                {/* Left panel: the active nested route renders here */}
                <div className="flex min-h-[760px] items-start rounded-md border border-black/20 bg-white px-6 py-12 sm:px-10 dark:border-white/10 dark:bg-[#0a0a0a] lg:min-h-0 lg:px-14 lg:py-28 xl:px-20">
                    <div className="mx-auto w-full max-w-[590px]">
                        <Outlet />
                    </div>
                </div>

                {/* Shared background and information panel */}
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
              .lf-background-motion { animation: none; }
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
                                reconnect it with its owner. When it’s returned, the owner can
                                send a reward to thank the finder.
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