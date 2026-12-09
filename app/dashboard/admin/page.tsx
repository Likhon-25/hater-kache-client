"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Clock, HardHat, ShieldCheck, UsersRound } from "lucide-react";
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

const statusStyles: Record<
  BookingStatus,
  { label: string; className: string }
> = {
  requested: {
    label: "Requested",
    className: "border-blue-200 bg-blue-50 text-blue-700",
  },
  accepted: {
    label: "Accepted",
    className: "border-purple-200 bg-purple-50 text-purple-700",
  },
  "in-progress": {
    label: "In Progress",
    className: "border-amber-200 bg-amber-50 text-amber-700",
  },
  completed: {
    label: "Completed",
    className: "border-emerald-200 bg-emerald-50 text-emerald-700",
  },
  rejected: {
    label: "Rejected",
    className: "border-rose-200 bg-rose-50 text-rose-700",
  },
  cancelled: {
    label: "Cancelled",
    className: "border-stone-200 bg-stone-100 text-stone-600",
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
        toast.error("Could not load dashboard stats.");
      }

      if (servicesResult.status === "fulfilled") {
        setPendingServices(servicesResult.value);
      } else {
        toast.error("Could not load services waiting for review.");
      }

      if (bookingsResult.status === "fulfilled") {
        setBookings(bookingsResult.value);
      } else {
        toast.error("Could not load latest bookings.");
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
      label: "Total Users",
      value: stats?.totalUsers,
      icon: UsersRound,
      hint: "All customer and technician accounts",
    },
    {
      label: "Total Technicians",
      value: stats?.totalTechnicians,
      icon: HardHat,
      hint: "Registered technicians on FixMate",
    },
    {
      label: "Pending Services",
      value: stats?.pendingServices,
      icon: Clock,
      hint: "Services waiting for your approval",
    },
  ];

  const latestPending = pendingServices.slice(0, 5);
  const latestBookings = bookings.slice(0, 5);

  return (
    <div>
      <DashboardPageHeader
        eyebrow="Admin dashboard"
        title="Manage the FixMate marketplace."
        description="A simple control centre for users, services, bookings, and transactions."
        icon={ShieldCheck}
      />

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
        <section className="rounded-2xl border border-orange-100 bg-card p-5 shadow-sm sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-base font-bold tracking-tight text-foreground sm:text-lg">
              Services waiting for review
            </h2>
            <Link
              href="/dashboard/admin/services"
              className="shrink-0 text-sm font-semibold text-orange-600 transition-colors hover:text-orange-700 hover:underline"
            >
              Review services
            </Link>
          </div>

          <div className="mt-4 divide-y divide-orange-100">
            {isLoading ? (
              <p className="py-6 text-center text-sm text-muted-foreground">
                Loading services...
              </p>
            ) : latestPending.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">
                No services are waiting for review.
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
                      {service.technicianName}, {service.category}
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
        <section className="rounded-2xl border border-orange-100 bg-card p-5 shadow-sm sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-base font-bold tracking-tight text-foreground sm:text-lg">
              Latest bookings
            </h2>
            <Link
              href="/dashboard/admin/bookings"
              className="shrink-0 text-sm font-semibold text-orange-600 transition-colors hover:text-orange-700 hover:underline"
            >
              All bookings
            </Link>
          </div>

          <div className="mt-4 divide-y divide-orange-100">
            {isLoading ? (
              <p className="py-6 text-center text-sm text-muted-foreground">
                Loading bookings...
              </p>
            ) : latestBookings.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">
                No bookings yet.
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
                        {booking.customerName} with {booking.technicianName}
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
