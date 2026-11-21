"use client";

import { cn } from "../../lib/utils.ts";
import {
    Gift,
    PackageCheck,
    PackageSearch,
    Search,
} from "lucide-react";
import type React from "react";

// The main props for the HowItWorks component
interface HowItWorksProps extends React.HTMLAttributes<HTMLElement> {}

// The props for a single step card
interface StepCardProps {
    icon: React.ReactNode;
    title: string;
    description: string;
    benefits: string[];
}

/**
 * A single step card within the "How It Works" section.
 * It displays an icon, title, description, and a list of benefits.
 */
const StepCard: React.FC<StepCardProps> = ({
                                               icon,
                                               title,
                                               description,
                                               benefits,
                                           }) => (
    <div
        className={cn(
            "relative rounded-2xl border bg-card p-6 text-card-foreground transition-all duration-300 ease-in-out",
            "hover:scale-105 hover:shadow-lg hover:border-primary/50 hover:bg-muted"
        )}
    >
        {/* Icon */}
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-muted text-primary">
            {icon}
        </div>
        {/* Title and Description */}
        <h3 className="mb-2 text-xl font-semibold">{title}</h3>
        <p className="mb-6 text-muted-foreground">{description}</p>
        {/* Benefits List */}
        <ul className="space-y-3">
            {benefits.map((benefit, index) => (
                <li key={index} className="flex items-center gap-3">
                    <div className="flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-full bg-primary/20">
                        <div className="h-2 w-2 rounded-full bg-primary"></div>
                    </div>
                    <span className="text-muted-foreground">{benefit}</span>
                </li>
            ))}
        </ul>
    </div>
);

/**
 * A responsive "How It Works" section for the Lost & Found system.
 * It displays a 4-step process: Reported, Found, Returned, Reward.
 * It is styled with shadcn/ui theme variables to support light and dark modes.
 */
export const Steps: React.FC<HowItWorksProps> = ({
                                                          className,
                                                          ...props
                                                      }) => {
    const stepsData = [
        {
            icon: <PackageSearch className="h-6 w-6" />,
            title: "Report",
            description:
                "Post the item you lost, or report one you found, with a clear description and location.",
            benefits: [
                "Add photos, category, and distinguishing details",
                "Automatic date and location tagging",
                "Save drafts and edit reports anytime",
            ],
        },
        {
            icon: <Search className="h-6 w-6" />,
            title: "Match",
            description:
                "Search lost and found reports to see if someone has already found what you're looking for.",
            benefits: [
                "Smart search understands imprecise descriptions",
                "Filter by category, location, and date",
                "Get notified when a possible match appears",
            ],
        },
        {
            icon: <PackageCheck className="h-6 w-6" />,
            title: "Return",
            description:
                "Confirm ownership and arrange the handover between the owner and the finder.",
            benefits: [
                "Verify ownership before handing over the item",
                "Chat with the other party securely",
                "Mark the item as returned when complete",
            ],
        },
        {
            icon: <Gift className="h-6 w-6" />,
            title: "Reward",
            description:
                "Once the item is returned, the owner can send a reward to thank the finder.",
            benefits: [
                "Choose a preset amount or enter your own",
                "Payments are tracked in your history",
                "Finders see their rewards in one place",
            ],
        },
    ];

    return (
        <section
            id="how-it-works"
            className={cn("w-full bg-background py-16 sm:py-24", className)}
            {...props}
        >
            <div className="container mx-auto px-4">
                {/* Section Header */}
                <div className="mx-auto mb-16 max-w-4xl text-center">
                    <h2 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
                        How it works
                    </h2>
                    <p className="mt-4 text-lg text-muted-foreground">
                        Report what you lost or found, match it with its owner, and say
                        thanks when it comes home.
                    </p>
                </div>

                {/* Step Indicators with Connecting Line */}
                <div className="relative mx-auto mb-8 hidden w-full max-w-5xl md:block">
                    <div
                        aria-hidden="true"
                        className="absolute left-[12.5%] top-1/2 h-0.5 w-[75%] -translate-y-1/2 bg-border"
                    ></div>
                    {/* Grid aligns the numbers with the card grid below */}
                    <div className="relative grid grid-cols-4">
                        {stepsData.map((_, index) => (
                            <div
                                key={index}
                                className="flex h-8 w-8 items-center justify-center justify-self-center rounded-full bg-muted font-semibold text-foreground ring-4 ring-background"
                            >
                                {index + 1}
                            </div>
                        ))}
                    </div>
                </div>

                {/* Steps Grid */}
                <div className="mx-auto grid max-w-5xl grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
                    {stepsData.map((step, index) => (
                        <StepCard
                            key={index}
                            icon={step.icon}
                            title={step.title}
                            description={step.description}
                            benefits={step.benefits}
                        />
                    ))}
                </div>
            </div>
        </section>
    );
};