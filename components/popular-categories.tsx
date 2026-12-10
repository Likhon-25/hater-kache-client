import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  CheckCircle2,
  Laptop,
  Plug,
  Refrigerator,
  Smartphone,
  Tv,
  Wallet,
  WashingMachine,
  Wind,
  type LucideIcon,
} from "lucide-react";

type PopularCategory = {
  name: string;
  hint: string;
  icon: LucideIcon;
  // Each card links to the services page already filtered for that repair.
  href: string;
};

const POPULAR_CATEGORIES: PopularCategory[] = [
  {
    name: "Smartphone",
    hint: "Screen, battery & charging",
    icon: Smartphone,
    href: "/services?search=smartphone",
  },
  {
    name: "Laptop & PC",
    hint: "Slow, broken or not starting",
    icon: Laptop,
    href: "/services?search=computer",
  },
  {
    name: "AC",
    hint: "Servicing & gas refill",
    icon: Wind,
    href: "/services?category=AC",
  },
  {
    name: "Refrigerator",
    hint: "Cooling & leaking issues",
    icon: Refrigerator,
    href: "/services?category=Refrigerator",
  },
  {
    name: "TV",
    hint: "Screen & sound repair",
    icon: Tv,
    href: "/services?search=TV",
  },
  {
    name: "Washing Machine",
    hint: "Spin, drain & noise",
    icon: WashingMachine,
    href: "/services?category=Washing%20Machine",
  },
  {
    name: "Electrical",
    hint: "Wiring, sockets & lights",
    icon: Plug,
    href: "/services?category=Electrical",
  },
];

const STATS = [
  { value: "1,200+", label: "Jobs completed" },
  { value: "100%", label: "Verified technicians" },
  { value: "4.9/5", label: "Customer rating" },
];

const TRUST_POINTS = [
  "Every technician is ID-verified and skill-checked.",
  "Clear, upfront pricing — no hidden charges.",
  "You pay only after the job is finished.",
  "Friendly support if anything needs a second look.",
];

export function PopularCategories() {
  return (
    <section className="border-b border-border bg-card/50">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-12">
          {/* Popular category cards */}
          <div>
            <span className="inline-flex items-center rounded-full border border-primary/15 bg-accent px-3 py-1 text-xs font-semibold uppercase tracking-wide text-primary">
              Popular categories
            </span>
            <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                  What can we fix for you?
                </h2>
                <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                  Tap a category to see the services available near you.
                </p>
              </div>

              <Link
                href="/services"
                className="group hidden items-center gap-1.5 text-sm font-semibold text-primary transition-colors hover:text-orange-700 sm:inline-flex"
              >
                All services
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {POPULAR_CATEGORIES.map((category) => (
                <Link
                  key={category.name}
                  href={category.href}
                  className="group flex items-center gap-3 rounded-2xl border border-orange-100 bg-card p-4 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-orange-200 hover:shadow-lg hover:shadow-orange-200/40"
                >
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                    <category.icon className="size-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-bold text-foreground">
                      {category.name}
                    </span>
                    <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                      {category.hint}
                    </span>
                  </span>
                  <ArrowRight className="size-4 shrink-0 text-muted-foreground transition-all group-hover:translate-x-0.5 group-hover:text-primary" />
                </Link>
              ))}

              <Link
                href="/services"
                className="group flex items-center gap-3 rounded-2xl border border-dashed border-orange-200 bg-orange-50/40 p-4 transition-colors hover:border-primary/40 hover:bg-orange-50"
              >
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-white text-primary shadow-sm">
                  <ArrowUpRight className="size-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-bold text-foreground">
                    See all services
                  </span>
                  <span className="mt-0.5 block text-xs text-muted-foreground">
                    Browse every repair we offer
                  </span>
                </span>
              </Link>
            </div>
          </div>

          {/* Why choose FixMate */}
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-orange-600 via-orange-500 to-amber-500 p-6 text-white shadow-lg shadow-orange-200/60 sm:p-8">
            <div
              aria-hidden
              className="pointer-events-none absolute -right-10 -top-12 size-40 rounded-full bg-white/15 blur-2xl"
            />
            <div
              aria-hidden
              className="pointer-events-none absolute -bottom-16 left-6 size-36 rounded-full bg-amber-200/20 blur-2xl"
            />

            <div className="relative">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-white/90">
                <BadgeCheck className="size-3.5" />
                Why choose FixMate
              </span>
              <h3 className="mt-4 text-xl font-bold tracking-tight sm:text-2xl">
                Trusted by your neighbours. Built on trust.
              </h3>

              <div className="mt-6 grid grid-cols-3 gap-3">
                {STATS.map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-2xl bg-white/12 px-2 py-3 text-center ring-1 ring-white/15"
                  >
                    <p className="text-lg font-bold tracking-tight sm:text-xl">
                      {stat.value}
                    </p>
                    <p className="mt-1 text-[10px] font-medium leading-snug text-white/80 sm:text-[11px]">
                      {stat.label}
                    </p>
                  </div>
                ))}
              </div>

              <ul className="mt-6 space-y-3 text-sm">
                {TRUST_POINTS.map((point) => (
                  <li key={point} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-white" />
                    <span className="text-white/90">{point}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-7 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold text-white">
                <Wallet className="size-4" />
                Pay after service, every time
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
