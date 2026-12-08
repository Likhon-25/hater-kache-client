import Link from "next/link";
import { ArrowUpRight, type LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

type DashboardPageHeaderProps = {
  eyebrow: string;
  title: string;
  description: string;
  icon: LucideIcon;
};

export function DashboardPageHeader({
  eyebrow,
  title,
  description,
  icon: Icon,
}: DashboardPageHeaderProps) {
  return (
    <section className="relative overflow-hidden rounded-[1.75rem] border border-orange-100 bg-gradient-to-br from-white via-[#fffaf5] to-[#ffedd5] p-6 shadow-sm shadow-orange-100/50 sm:p-8">
      <div
        aria-hidden
        className="pointer-events-none absolute -right-16 -top-20 size-56 rounded-full bg-orange-200/40 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-24 left-1/3 size-48 rounded-full bg-amber-200/30 blur-3xl"
      />

      <div className="relative max-w-2xl">
        <span className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-white/80 px-3 py-1 text-xs font-semibold text-orange-700 shadow-sm backdrop-blur">
          <Icon className="size-3.5" />
          {eyebrow}
        </span>
        <h1 className="mt-4 text-balance text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          {title}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
          {description}
        </p>
      </div>
    </section>
  );
}

type DashboardRouteCardProps = {
  title: string;
  description: string;
  href: string;
  icon: LucideIcon;
};

export function DashboardRouteCard({
  title,
  description,
  href,
  icon: Icon,
}: DashboardRouteCardProps) {
  return (
    <Link
      href={href}
      className={cn(
        "group relative overflow-hidden rounded-2xl border border-orange-100 bg-card p-5 shadow-sm",
        "transition-all duration-200 hover:-translate-y-0.5 hover:border-orange-200 hover:shadow-md"
      )}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -right-8 -top-10 size-28 rounded-full bg-orange-100/60 blur-2xl"
      />

      <div className="relative flex items-start justify-between gap-3">
        <span className="flex size-11 items-center justify-center rounded-2xl bg-orange-50 text-orange-600">
          <Icon className="size-5" />
        </span>
        <ArrowUpRight className="size-4 text-stone-300 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-orange-500" />
      </div>

      <h2 className="relative mt-4 text-sm font-semibold text-foreground">
        {title}
      </h2>
      <p className="relative mt-1.5 text-xs leading-relaxed text-muted-foreground">
        {description}
      </p>
    </Link>
  );
}

type DashboardStatCardProps = {
  label: string;
  value: number | string;
  icon: LucideIcon;
  hint?: string;
};

export function DashboardStatCard({
  label,
  value,
  icon: Icon,
  hint,
}: DashboardStatCardProps) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-orange-100 bg-card p-5 shadow-sm">
      <div
        aria-hidden
        className="pointer-events-none absolute -right-6 -top-8 size-20 rounded-full bg-orange-100/60 blur-2xl"
      />
      <div className="relative flex items-center justify-between gap-3">
        <span className="flex size-10 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
          <Icon className="size-5" />
        </span>
        <span className="text-2xl font-bold tracking-tight text-foreground">
          {value}
        </span>
      </div>
      <p className="relative mt-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {label}
      </p>
      {hint ? (
        <p className="relative mt-1 text-xs text-muted-foreground">{hint}</p>
      ) : null}
    </div>
  );
}

type EmptyStateProps = {
  icon: LucideIcon;
  title: string;
  description: string;
};

export function EmptyState({
  icon: Icon,
  title,
  description,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-orange-200 bg-card px-6 py-14 text-center shadow-sm">
      <span className="flex size-12 items-center justify-center rounded-2xl bg-orange-50 text-orange-500">
        <Icon className="size-6" />
      </span>
      <h2 className="mt-4 text-sm font-semibold text-foreground">{title}</h2>
      <p className="mt-1 max-w-md text-sm leading-relaxed text-muted-foreground">
        {description}
      </p>
      <span className="mt-5 inline-flex items-center rounded-full border border-orange-100 bg-orange-50 px-3 py-1 text-[11px] font-semibold text-orange-700">
        Route ready
      </span>
    </div>
  );
}
