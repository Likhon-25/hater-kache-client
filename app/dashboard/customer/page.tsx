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
import { translateMessage } from "@/lib/i18n";

const customerRoutes = [
  {
    title: "আমার বুকিং",
    description: "আপনার আসন্ন ও সম্পন্ন হওয়া মেরামতের বুকিংগুলো দেখুন।",
    href: "/dashboard/customer/bookings",
    icon: CalendarCheck,
  },
  {
    title: "পেমেন্টসমূহ",
    description: "আপনার পেমেন্ট ইতিহাস ও সার্ভিসের ইনভয়েস দেখুন।",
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
        const data = await getBookingsByCustomer();
        if (!cancelled) setBookings(data);
      } catch (error) {
        if (!cancelled) {
          toast.error(
            error instanceof Error
              ? translateMessage(error.message, "আপনার ড্যাশবোর্ড লোড করা যায়নি।")
              : "আপনার ড্যাশবোর্ড লোড করা যায়নি।"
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
      label: "মোট রিকোয়েস্ট",
      value: totalRequests,
      icon: ClipboardList,
    },
    {
      label: "চলমান কাজ",
      value: activeJobs,
      icon: Wrench,
    },
    {
      label: "সম্পন্ন কাজ",
      value: completedJobs,
      icon: CheckCircle2,
    },
  ];

  return (
    <div>
      <DashboardPageHeader
        eyebrow="গ্রাহক ড্যাশবোর্ড"
        title="আপনার মেরামত হাবে স্বাগতম।"
        description="আপনার মেরামতের রিকোয়েস্টগুলো ট্র্যাক করুন, কোনটি চলছে দেখুন এবং সম্পন্ন কাজগুলো দেখুন।"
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
