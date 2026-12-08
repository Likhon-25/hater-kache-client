"use client";

import { useEffect, useState } from "react";
import {
  CalendarCheck,
  CheckCircle2,
  ClipboardList,
  CreditCard,
  Sparkles,
  Wrench,
} from "lucide-react";
import { toast } from "sonner";

import {
  DashboardPageHeader,
  DashboardRouteCard,
  DashboardStatCard,
} from "@/components/dashboard/dashboard-ui";
import { useSession } from "@/lib/auth-client";
import { getBookingsByCustomer, type Booking } from "@/lib/actions/bookings";

const customerRoutes = [
  {
    title: "My Bookings",
    description: "View your upcoming and completed repair bookings.",
    href: "/dashboard/customer/bookings",
    icon: CalendarCheck,
  },
  {
    title: "Payments",
    description: "Review your payment history and service invoices.",
    href: "/dashboard/customer/payments",
    icon: CreditCard,
  },
];

const activeStatuses = ["requested", "accepted", "in-progress"];

export default function CustomerDashboard() {
  const { data: session, isPending } = useSession();
  const customerEmail = session?.user?.email || "";

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (isPending) return;

    let cancelled = false;

    async function loadBookings() {
      // Wait one microtask so state updates happen after the effect body.
      await Promise.resolve();

      if (cancelled) return;

      if (!customerEmail) {
        setBookings([]);
        setIsLoading(false);
        return;
      }

      try {
        const data = await getBookingsByCustomer(customerEmail);
        if (!cancelled) setBookings(data);
      } catch (error) {
        if (!cancelled) {
          toast.error(
            error instanceof Error
              ? error.message
              : "Could not load your dashboard."
          );
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    loadBookings();

    return () => {
      cancelled = true;
    };
  }, [customerEmail, isPending]);

  const totalRequests = bookings.length;
  const activeJobs = bookings.filter((booking) =>
    activeStatuses.includes(booking.status)
  ).length;
  const completedJobs = bookings.filter(
    (booking) => booking.status === "completed"
  ).length;

  const stats = [
    {
      label: "Total Requests",
      value: totalRequests,
      icon: ClipboardList,
    },
    {
      label: "Active Jobs",
      value: activeJobs,
      icon: Wrench,
    },
    {
      label: "Completed Jobs",
      value: completedJobs,
      icon: CheckCircle2,
    },
  ];

  return (
    <div>
      <DashboardPageHeader
        eyebrow="Customer dashboard"
        title="Welcome to your repair hub."
        description="Track your repair requests, see what is in progress, and review completed jobs."
        icon={Sparkles}
      />

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map((stat) => (
          <DashboardStatCard
            key={stat.label}
            label={stat.label}
            value={isLoading ? "…" : stat.value}
            icon={stat.icon}
          />
        ))}
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {customerRoutes.map((route) => (
          <DashboardRouteCard
            key={route.href}
            title={route.title}
            description={route.description}
            href={route.href}
            icon={route.icon}
          />
        ))}
      </div>
    </div>
  );
}
