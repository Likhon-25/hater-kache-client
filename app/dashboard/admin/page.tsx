"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CircleDollarSign,
  Clock,
  HardHat,
  ReceiptText,
  ShieldCheck,
  UsersRound,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";

import {
  DashboardPageHeader,
  DashboardStatCard,
} from "@/components/dashboard/dashboard-ui";
import { getAdminStats, type AdminStats } from "@/lib/actions/stats";
import { getPendingServices, type Service } from "@/lib/actions/services";
import {
  getAllBookings,
  type Booking,
  type BookingStatus,
} from "@/lib/actions/bookings";
import { cn } from "@/lib/utils";
import {
  BOOKING_STATUS_LABELS,
  BRAND_NAME,
  categoryLabel,
} from "@/lib/i18n";

const statusStyles: Record<
  BookingStatus,
  { label: string; className: string }
> = {
  requested: {
    label: BOOKING_STATUS_LABELS.requested,
    className: "border-brand-200 bg-brand-50 text-brand-700",
  },
  accepted: {
    label: BOOKING_STATUS_LABELS.accepted,
    className: "border-purple-200 bg-purple-50 text-purple-700",
  },
  "in-progress": {
    label: BOOKING_STATUS_LABELS["in-progress"],
    className: "border-amber-200 bg-amber-50 text-amber-700",
  },
  completed: {
    label: BOOKING_STATUS_LABELS.completed,
    className: "border-emerald-200 bg-emerald-50 text-emerald-700",
  },
  rejected: {
    label: BOOKING_STATUS_LABELS.rejected,
    className: "border-rose-200 bg-rose-50 text-rose-700",
  },
  cancelled: {
    label: BOOKING_STATUS_LABELS.cancelled,
    className: "border-cool-200 bg-cool-100 text-cool-600",
  },
};

function formatMoney(value: number) {
  return `$${Number(value || 0).toLocaleString("en-US", {
    maximumFractionDigits: 2,
  })}`;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [pendingServices, setPendingServices] = useState<Service[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasStatsError, setHasStatsError] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadOverview() {
      // Wait one microtask so state updates happen after the effect body.
      await Promise.resolve();

      if (cancelled) return;

      const [statsResult, servicesResult, bookingsResult] =
        await Promise.allSettled([
          getAdminStats(),
          getPendingServices(),
          getAllBookings(),
        ]);

      if (cancelled) return;

      if (statsResult.status === "fulfilled") {
        setStats(statsResult.value);
        setHasStatsError(false);
      } else {
        setHasStatsError(true);
        toast.error("ড্যাশবোর্ডের পরিসংখ্যান লোড করা যায়নি।");
      }

      if (servicesResult.status === "fulfilled") {
        setPendingServices(servicesResult.value);
      } else {
        toast.error("পর্যালোচনার অপেক্ষায় থাকা সার্ভিসগুলো লোড করা যায়নি।");
      }

      if (bookingsResult.status === "fulfilled") {
        setBookings(bookingsResult.value);
      } else {
        toast.error("সাম্প্রতিক বুকিংগুলো লোড করা যায়নি।");
      }

      setIsLoading(false);
    }

    loadOverview();

    return () => {
      cancelled = true;
    };
  }, []);

  const statCards = [
    {
      label: "মোট ব্যবহারকারী",
      value: stats?.totalUsers,
      icon: UsersRound,
      hint: "সব গ্রাহক ও টেকনিশিয়ান অ্যাকাউন্ট",
    },
    {
      label: "মোট টেকনিশিয়ান",
      value: stats?.totalTechnicians,
      icon: HardHat,
      hint: `${BRAND_NAME}-এ নিবন্ধিত টেকনিশিয়ান`,
    },
    {
      label: "অপেক্ষমাণ সার্ভিস",
      value: stats?.pendingServices,
      icon: Clock,
      hint: "আপনার অনুমোদনের অপেক্ষায় থাকা সার্ভিস",
    },
  ];

  const latestPending = pendingServices.slice(0, 5);
  const latestBookings = bookings.slice(0, 5);

  const revenueValue =
    isLoading || hasStatsError || stats?.totalRevenue === undefined
      ? isLoading
        ? "…"
        : "—"
      : formatMoney(stats.totalRevenue);

  const paymentsValue =
    isLoading || hasStatsError || stats?.totalPayments === undefined
      ? isLoading
        ? "…"
        : "—"
      : stats.totalPayments;

  const customersValue =
    isLoading || hasStatsError || stats?.payingCustomers === undefined
      ? isLoading
        ? "…"
        : "—"
      : stats.payingCustomers;

  return (
    <div>
      <DashboardPageHeader
        eyebrow="অ্যাডমিন ড্যাশবোর্ড"
        title={`${BRAND_NAME} মার্কেটপ্লেস পরিচালনা করুন।`}
        description="ব্যবহারকারী, সার্ভিস, বুকিং ও লেনদেনের জন্য একটি সহজ নিয়ন্ত্রণকেন্দ্র।"
        icon={ShieldCheck}
      />

      {/* Revenue overview */}
      <section className="mt-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold tracking-tight text-foreground sm:text-base">
              আয়ের সারসংক্ষেপ
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              গ্রাহকদের কাছ থেকে আদায় করা এবং টেকনিশিয়ানদের পরিশোধ করা অর্থ।
            </p>
          </div>
          <Link
            href="/dashboard/admin/transactions"
            className="shrink-0 text-sm font-semibold text-brand-600 transition-colors hover:text-brand-700 hover:underline"
          >
            সব লেনদেন
          </Link>
        </div>

        <div className="mt-3 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-brand-700 via-brand-600 to-brand-500 p-5 text-white shadow-sm shadow-brand-200/60 sm:p-6">
            <div
              aria-hidden
              className="pointer-events-none absolute -right-8 -top-10 size-32 rounded-full bg-white/15 blur-2xl"
            />
            <div
              aria-hidden
              className="pointer-events-none absolute -bottom-12 left-6 size-28 rounded-full bg-brand-200/20 blur-2xl"
            />

            <div className="relative flex items-center gap-2">
              <span className="flex size-8 items-center justify-center rounded-lg bg-white/20">
                <CircleDollarSign className="size-4" />
              </span>
              <p className="text-xs font-semibold uppercase tracking-wide text-white/80">
                মোট আয়
              </p>
            </div>
            <p className="relative mt-3 text-3xl font-bold tracking-tight">
              {revenueValue}
            </p>
            <p className="relative mt-1 text-xs text-white/80">
              {stats?.totalPayments
                ? `${stats.totalPayments}টি পেমেন্ট থেকে`
                : "এখনো কোনো পেমেন্ট নেই"}
            </p>
          </div>

          <DashboardStatCard
            label="প্রাপ্ত পেমেন্ট"
            value={paymentsValue}
            icon={ReceiptText}
            hint="সম্পন্ন গ্রাহক পেমেন্ট"
          />

          <DashboardStatCard
            label="পেমেন্টকারী গ্রাহক"
            value={customersValue}
            icon={Wallet}
            hint="যারা অন্তত একবার পেমেন্ট করেছেন এমন গ্রাহক"
          />
        </div>
      </section>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {statCards.map((stat) => (
          <DashboardStatCard
            key={stat.label}
            label={stat.label}
            value={
              isLoading
                ? "…"
                : hasStatsError || stat.value === undefined
                  ? "—"
                  : stat.value
            }
            icon={stat.icon}
            hint={stat.hint}
          />
        ))}
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        {/* Services waiting for review */}
        <section className="rounded-2xl border border-brand-100 bg-card p-5 shadow-sm sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-base font-bold tracking-tight text-foreground sm:text-lg">
              পর্যালোচনার অপেক্ষায় থাকা সার্ভিস
            </h2>
            <Link
              href="/dashboard/admin/services"
              className="shrink-0 text-sm font-semibold text-brand-600 transition-colors hover:text-brand-700 hover:underline"
            >
              সার্ভিস পর্যালোচনা করুন
            </Link>
          </div>

          <div className="mt-4 divide-y divide-brand-100">
            {isLoading ? (
              <p className="py-6 text-center text-sm text-muted-foreground">
                সার্ভিসগুলো লোড হচ্ছে...
              </p>
            ) : latestPending.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">
                পর্যালোচনার অপেক্ষায় কোনো সার্ভিস নেই।
              </p>
            ) : (
              latestPending.map((service) => (
                <div
                  key={service._id}
                  className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-foreground sm:text-base">
                      {service.title}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-muted-foreground sm:text-sm">
                      {service.technicianName}, {categoryLabel(service.category)}
                    </p>
                  </div>
                  <span className="shrink-0 text-sm font-semibold text-foreground sm:text-base">
                    {formatMoney(service.basePrice)}
                  </span>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Latest bookings */}
        <section className="rounded-2xl border border-brand-100 bg-card p-5 shadow-sm sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-base font-bold tracking-tight text-foreground sm:text-lg">
              সাম্প্রতিক বুকিং
            </h2>
            <Link
              href="/dashboard/admin/bookings"
              className="shrink-0 text-sm font-semibold text-brand-600 transition-colors hover:text-brand-700 hover:underline"
            >
              সব বুকিং
            </Link>
          </div>

          <div className="mt-4 divide-y divide-brand-100">
            {isLoading ? (
              <p className="py-6 text-center text-sm text-muted-foreground">
                বুকিংগুলো লোড হচ্ছে...
              </p>
            ) : latestBookings.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">
                এখনো কোনো বুকিং নেই।
              </p>
            ) : (
              latestBookings.map((booking) => {
                const style = statusStyles[booking.status];

                return (
                  <div
                    key={booking._id}
                    className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-foreground sm:text-base">
                        {booking.serviceTitle}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-muted-foreground sm:text-sm">
                        {booking.customerName}-এর সঙ্গে {booking.technicianName}
                      </p>
                    </div>
                    <span
                      className={cn(
                        "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold sm:text-xs",
                        style.className
                      )}
                    >
                      <span className="size-1.5 rounded-full bg-current opacity-70" />
                      {style.label}
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
