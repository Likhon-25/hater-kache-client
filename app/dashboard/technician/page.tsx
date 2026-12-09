"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Clock, DollarSign, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

import { DashboardPageHeader, DashboardStatCard } from "@/components/dashboard/dashboard-ui";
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
        const data = await getServicesByTechnician(technicianEmail);
        if (!cancelled) setServices(data);
      } catch (error) {
        if (!cancelled) {
          toast.error(
            error instanceof Error ? error.message : "Could not load your services."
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
        const data = await getBookingsByTechnician(technicianEmail);
        if (!cancelled) setBookings(data);
      } catch (error) {
        if (!cancelled) {
          toast.error(
            error instanceof Error ? error.message : "Could not load your requests."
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
        const data = await getPaymentsByTechnician(technicianEmail);
        if (!cancelled) setPayments(data);
      } catch (error) {
        if (!cancelled) {
          toast.error(
            error instanceof Error ? error.message : "Could not load your earnings."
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
      label: "Total services",
      value: totalServices,
      icon: CheckCircle2,
      hint: "All services you have created",
    },
    {
      label: "Approved services",
      value: approvedServices,
      icon: ShieldCheck,
      hint: "Services approved and visible to customers",
    },
    {
      label: "Pending requests",
      value: pendingRequests,
      icon: Clock,
      hint: "Customer requests awaiting your response",
    },
    {
      label: "Total earning",
      value: formatMoney(totalEarning),
      icon: DollarSign,
      hint: "Sum of all payments received for your completed jobs",
    },
  ];

  const isStatsLoading =
    isLoadingServices || isLoadingBookings || isLoadingPayments;

  return (
    <div>
      <DashboardPageHeader
        eyebrow="Technician dashboard"
        title="Manage your repair services."
        description="A simple workspace for your services, requests, and profile."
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
