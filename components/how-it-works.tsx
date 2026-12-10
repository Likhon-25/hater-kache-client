import Link from "next/link";
import {
  ArrowRight,
  ClipboardList,
  Search,
  Wallet,
  Wrench,
  type LucideIcon,
} from "lucide-react";

type Step = {
  title: string;
  description: string;
  icon: LucideIcon;
};

const STEPS: Step[] = [
  {
    title: "Find a service",
    description:
      "Browse a category or search for the device that needs fixing.",
    icon: Search,
  },
  {
    title: "Send a request",
    description:
      "Choose your service type and area, then send the booking request.",
    icon: ClipboardList,
  },
  {
    title: "Technician fixes it",
    description:
      "A verified technician accepts the job and repairs it on the spot.",
    icon: Wrench,
  },
  {
    title: "Pay after completion",
    description:
      "Check the work first — you only pay once the device is fixed.",
    icon: Wallet,
  },
];

export function HowItWorks() {
  return (
    <section className="border-b border-border">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center rounded-full border border-primary/15 bg-accent px-3 py-1 text-xs font-semibold uppercase tracking-wide text-primary">
            Simple process
          </span>
          <h2 className="mt-4 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            How FixMate works
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
            From broken to fixed in four simple steps — no phone calls and no
            haggling over the price.
          </p>
        </div>

        <div className="relative mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          {/* Dashed connector behind the cards on large screens */}
          <div
            aria-hidden
            className="pointer-events-none absolute left-[12%] right-[12%] top-11 hidden border-t-2 border-dashed border-primary/20 lg:block"
          />

          {STEPS.map((step, index) => (
            <div
              key={step.title}
              className="group relative rounded-3xl border border-orange-100 bg-card p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-orange-200 hover:shadow-xl hover:shadow-orange-200/40"
            >
              <span className="absolute -top-3 left-6 rounded-full bg-primary px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-primary-foreground shadow-sm">
                Step {index + 1}
              </span>

              <span className="relative flex size-12 items-center justify-center rounded-2xl bg-orange-50 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                <step.icon className="size-6" />
              </span>

              <h3 className="mt-4 text-base font-bold text-foreground">
                {step.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                {step.description}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-9 flex justify-center">
          <Link
            href="/services"
            className="group inline-flex items-center gap-1.5 text-sm font-semibold text-primary transition-colors hover:text-orange-700"
          >
            Start with a service
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
