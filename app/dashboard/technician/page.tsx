"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Clock, DollarSign, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

import { DashboardPageHeader, DashboardStatCard } from "@/components/dashboard/dashboard-ui";
import { translateMessage } from "@/lib/i18n";
import { useSession } from "@/lib/auth-client";
import { getServicesByTechnician } from "@/lib/actions/services";
import {
  getBookingsByTechnician,
  getPaymentsByTechnician,
  type Booking as TechBooking,
  type Payment,
} from "@/lib/actions/bookings";
import type { Service } from "@/lib/actions/services";

function formatMoney(value: number) {
  return `$${value.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export default function TechnicianDashboard() {
  const { data: session, isPending } = useSession();
  const technicianEmail = session?.user?.email || "";

  const [services, setServices] = useState<Service[]>([]);
  const [isLoadingServices, setIsLoadingServices] = useState(true);
  const [bookings, setBookings] = useState<TechBooking[]>([]);
  const [isLoadingBookings, setIsLoadingBookings] = useState(true);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [isLoadingPayments, setIsLoadingPayments] = useState(true);

  useEffect(() => {
    if (isPending) return;

    let cancelled = false;

    async function loadServices() {
      await Promise.resolve();

      if (cancelled) return;

      if (!technicianEmail) {
        setServices([]);
        setIsLoadingServices(false);
        return;
      }

      try {
        const data = await getServicesByTechnician();
        if (!cancelled) setServices(data);
      } catch (error) {
        if (!cancelled) {
          toast.error(
            translateMessage(
              error instanceof Error ? error.message : undefined,
              "আপনার সার্ভিসগুলো লোড করা যায়নি।"
            )
          );
        }
      } finally {
        if (!cancelled) setIsLoadingServices(false);
      }
    }

    async function loadBookings() {
      await Promise.resolve();

      if (cancelled) return;

      if (!technicianEmail) {
        setBookings([]);
        setIsLoadingBookings(false);
        return;
      }

      try {
        const data = await getBookingsByTechnician();
        if (!cancelled) setBookings(data);
      } catch (error) {
        if (!cancelled) {
          toast.error(
            translateMessage(
              error instanceof Error ? error.message : undefined,
              "আপনার রিকোয়েস্টগুলো লোড করা যায়নি।"
            )
          );
        }
      } finally {
        if (!cancelled) setIsLoadingBookings(false);
      }
    }

    async function loadPayments() {
      await Promise.resolve();

      if (cancelled) return;

      if (!technicianEmail) {
        setPayments([]);
        setIsLoadingPayments(false);
        return;
      }

      try {
        const data = await getPaymentsByTechnician();
        if (!cancelled) setPayments(data);
      } catch (error) {
        if (!cancelled) {
          toast.error(
            translateMessage(
              error instanceof Error ? error.message : undefined,
              "আপনার আয়ের তথ্য লোড করা যায়নি।"
            )
          );
        }
      } finally {
        if (!cancelled) setIsLoadingPayments(false);
      }
    }

    loadServices();
    loadBookings();
    loadPayments();

    return () => {
      cancelled = true;
    };
  }, [isPending, technicianEmail]);

  const totalServices = services.length;
  const approvedServices = services.filter(
    (s) => s.approvalStatus === "approved"
  ).length;
  const pendingRequests = bookings.filter((b) => b.status === "requested").length;
  const totalEarning = payments.reduce(
    (sum, payment) => sum + Number(payment.amount || 0),
    0
  );

  const stats = [
    {
      label: "মোট সার্ভিস",
      value: totalServices,
      icon: CheckCircle2,
      hint: "আপনার তৈরি করা সব সার্ভিস",
    },
    {
      label: "অনুমোদিত সার্ভিস",
      value: approvedServices,
      icon: ShieldCheck,
      hint: "গ্রাহকদের কাছে দৃশ্যমান অনুমোদিত সার্ভিস",
    },
    {
      label: "অপেক্ষমাণ রিকোয়েস্ট",
      value: pendingRequests,
      icon: Clock,
      hint: "আপনার উত্তরের অপেক্ষায় থাকা গ্রাহকের রিকোয়েস্ট",
    },
    {
      label: "মোট আয়",
      value: formatMoney(totalEarning),
      icon: DollarSign,
      hint: "সম্পন্ন কাজের জন্য পাওয়া সব পেমেন্টের যোগফল",
    },
  ];

  const isStatsLoading =
    isLoadingServices || isLoadingBookings || isLoadingPayments;

  return (
    <div>
      <DashboardPageHeader
        eyebrow="টেকনিশিয়ান ড্যাশবোর্ড"
        title="আপনার রিপেয়ার সার্ভিসগুলো পরিচালনা করুন।"
        description="আপনার সার্ভিস, রিকোয়েস্ট ও প্রোফাইলের জন্য একটি সহজ জায়গা।"
        icon={ShieldCheck}
      />

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <DashboardStatCard
            key={stat.label}
            label={stat.label}
            value={isStatsLoading ? "…" : stat.value}
            icon={stat.icon}
            hint={stat.hint}
          />
        ))}
      </div>
    </div>
  );
}
