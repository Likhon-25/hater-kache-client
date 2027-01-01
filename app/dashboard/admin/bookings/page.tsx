"use client";

import { useEffect, useState } from "react";
import {
  CalendarCheck,
  Inbox,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { DashboardPageHeader } from "@/components/dashboard/dashboard-ui";
import {
  getAllBookings,
  type Booking,
  type BookingStatus,
  type PaymentStatus,
} from "@/lib/actions/bookings";
import { cn } from "@/lib/utils";
import {
  BOOKING_STATUS_LABELS,
  categoryLabel,
  DATE_LOCALE,
  PAYMENT_STATUS_LABELS,
  translateMessage,
} from "@/lib/i18n";

type StatusFilter = "all" | BookingStatus;

const filterTabs: { id: StatusFilter; label: string }[] = [
  { id: "all", label: "সব" },
  { id: "requested", label: "অপেক্ষমাণ" },
  { id: "accepted", label: "গৃহীত" },
  { id: "in-progress", label: "কাজ চলছে" },
  { id: "completed", label: "সম্পন্ন" },
  { id: "rejected", label: "প্রত্যাখ্যাত" },
  { id: "cancelled", label: "বাতিল" },
];

const statusStyles: Record<
  BookingStatus,
  { label: string; className: string; dot: string }
> = {
  requested: {
    label: BOOKING_STATUS_LABELS.requested,
    className: "border-brand-200 bg-brand-50 text-brand-700",
    dot: "bg-brand-500",
  },
  accepted: {
    label: BOOKING_STATUS_LABELS.accepted,
    className: "border-purple-200 bg-purple-50 text-purple-700",
    dot: "bg-purple-500",
  },
  "in-progress": {
    label: BOOKING_STATUS_LABELS["in-progress"],
    className: "border-amber-200 bg-amber-50 text-amber-700",
    dot: "bg-amber-500",
  },
  completed: {
    label: BOOKING_STATUS_LABELS.completed,
    className: "border-emerald-200 bg-emerald-50 text-emerald-700",
    dot: "bg-emerald-500",
  },
  rejected: {
    label: BOOKING_STATUS_LABELS.rejected,
    className: "border-rose-200 bg-rose-50 text-rose-700",
    dot: "bg-rose-500",
  },
  cancelled: {
    label: BOOKING_STATUS_LABELS.cancelled,
    className: "border-cool-200 bg-cool-100 text-cool-600",
    dot: "bg-cool-400",
  },
};

const paymentStyles: Record<
  PaymentStatus,
  { label: string; className: string; dot: string }
> = {
  unpaid: {
    label: PAYMENT_STATUS_LABELS.unpaid,
    className: "border-rose-200 bg-rose-50 text-rose-700",
    dot: "bg-rose-500",
  },
  paid: {
    label: PAYMENT_STATUS_LABELS.paid,
    className: "border-emerald-200 bg-emerald-50 text-emerald-700",
    dot: "bg-emerald-500",
  },
};

function formatDate(value?: string) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString(DATE_LOCALE, {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

function formatMoney(value: number) {
  return `$${Number(value || 0).toLocaleString("en-US", {
    maximumFractionDigits: 2,
  })}`;
}

function getTicket(booking: Booking) {
  return `#FM-${booking._id.slice(-4).toUpperCase()}`;
}

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [filter, setFilter] = useState<StatusFilter>("all");

  useEffect(() => {
    let cancelled = false;

    async function loadBookings() {
      // Wait one microtask so state updates happen after the effect body.
      await Promise.resolve();

      if (cancelled) return;

      try {
        const data = await getAllBookings();
        if (!cancelled) {
          setBookings(data);
          setHasError(false);
        }
      } catch (error) {
        if (!cancelled) {
          setHasError(true);
          toast.error(
            translateMessage(
              error instanceof Error ? error.message : undefined,
              "বুকিংসমূহ লোড করা যায়নি।"
            )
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
  }, [reloadKey]);

  function handleRetry() {
    setIsLoading(true);
    setHasError(false);
    setReloadKey((current) => current + 1);
  }

  function countFor(tabId: StatusFilter) {
    if (tabId === "all") return bookings.length;
    return bookings.filter((booking) => booking.status === tabId).length;
  }

  const visibleBookings = bookings.filter((booking) =>
    filter === "all" ? true : booking.status === filter
  );

  const activeTab =
    filterTabs.find((tab) => tab.id === filter) ?? filterTabs[0];

  return (
    <div>
      <DashboardPageHeader
        eyebrow="অ্যাডমিন · বুকিং"
        title="সব বুকিং"
        description="প্ল্যাটফর্মের সব মেরামত কাজ। এটি একটি শুধু-পাঠ উপস্থাপনা, তাই এখান থেকে বুকিং পরিবর্তন করা যায় না।"
        icon={CalendarCheck}
      />

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {filterTabs.map((tab) => {
            const isActive = filter === tab.id;

            return (
              <button
                key={tab.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => setFilter(tab.id)}
                className={cn(
                  "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-medium transition",
                  isActive
                    ? "border-primary bg-primary text-primary-foreground shadow-sm"
                    : "border-brand-100 bg-card text-muted-foreground hover:border-brand-200 hover:text-foreground"
                )}
              >
                {tab.label}
                <span
                  className={cn(
                    "rounded-full px-1.5 text-[11px] font-bold",
                    isActive
                      ? "bg-white/25 text-primary-foreground"
                      : "bg-brand-50 text-brand-600"
                  )}
                >
                  {isLoading ? "–" : countFor(tab.id)}
                </span>
              </button>
            );
          })}
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleRetry}
          disabled={isLoading}
          className="shrink-0 self-start rounded-xl border-brand-200 bg-card text-brand-700 hover:bg-brand-50 hover:text-brand-800 sm:self-auto"
        >
          <RefreshCw className={cn("size-3.5", isLoading && "animate-spin")} />
          রিফ্রেশ
        </Button>
      </div>

      <div className="mt-4 overflow-hidden rounded-2xl border border-brand-100 bg-card shadow-sm">
        <Table className="min-w-[1040px]">
          <TableHeader>
            <TableRow className="border-brand-100 bg-brand-50/50 hover:bg-brand-50/50">
              <TableHead className="pl-5 sm:pl-6">টিকিট</TableHead>
              <TableHead>সার্ভিস</TableHead>
              <TableHead>গ্রাহক</TableHead>
              <TableHead>টেকনিশিয়ান</TableHead>
              <TableHead>তারিখ</TableHead>
              <TableHead>অবস্থা</TableHead>
              <TableHead>পেমেন্ট</TableHead>
              <TableHead className="pr-5 text-right sm:pr-6">
                পরিমাণ
              </TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {isLoading ? (
              <TableRow className="border-brand-100 hover:bg-transparent">
                <TableCell colSpan={8} className="py-12 text-center">
                  <Loader2 className="mx-auto size-5 animate-spin text-brand-500" />
                  <p className="mt-2 text-xs text-muted-foreground">
                    বুকিংসমূহ লোড হচ্ছে...
                  </p>
                </TableCell>
              </TableRow>
            ) : hasError ? (
              <TableRow className="border-brand-100 hover:bg-transparent">
                <TableCell colSpan={8} className="py-12 text-center">
                  <p className="text-sm font-semibold text-foreground">
                    বুকিংসমূহ লোড করা যায়নি
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    আপনার ইন্টারনেট সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleRetry}
                    className="mt-4 gap-1.5 rounded-xl border-brand-200 text-brand-700 hover:bg-brand-50 hover:text-brand-800"
                  >
                    <RefreshCw className="size-3.5" />
                    আবার চেষ্টা করুন
                  </Button>
                </TableCell>
              </TableRow>
            ) : visibleBookings.length === 0 ? (
              <TableRow className="border-brand-100 hover:bg-transparent">
                <TableCell colSpan={8} className="py-12 text-center">
                  <span className="mx-auto flex size-11 items-center justify-center rounded-2xl bg-brand-50 text-brand-500">
                    <Inbox className="size-5" />
                  </span>
                  <p className="mt-3 text-sm font-semibold text-foreground">
                    {bookings.length === 0
                      ? "এখনো কোনো বুকিং নেই"
                      : `"${activeTab.label}" অবস্থার কোনো বুকিং পাওয়া যায়নি`}
                  </p>
                  <p className="mx-auto mt-1 max-w-sm text-xs leading-relaxed text-muted-foreground">
                    {bookings.length === 0
                      ? "গ্রাহকদের মেরামতের রিকোয়েস্ট এখানে দেখা যাবে।"
                      : "অন্য বুকিং দেখতে ভিন্ন অবস্থার ফিল্টার ব্যবহার করুন।"}
                  </p>
                </TableCell>
              </TableRow>
            ) : (
              visibleBookings.map((booking) => {
                const status = statusStyles[booking.status];
                const payment = paymentStyles[booking.paymentStatus];

                return (
                  <TableRow
                    key={booking._id}
                    className="border-brand-100 hover:bg-brand-50/40"
                  >
                    <TableCell className="py-3 pl-5 font-mono text-xs text-muted-foreground sm:pl-6">
                      {getTicket(booking)}
                    </TableCell>

                    <TableCell>
                      <p
                        className="max-w-[190px] truncate text-sm font-semibold text-foreground"
                        title={booking.serviceTitle}
                      >
                        {booking.serviceTitle}
                      </p>
                      <p className="mt-0.5 max-w-[190px] truncate text-xs text-muted-foreground">
                        {categoryLabel(booking.category)}
                      </p>
                    </TableCell>

                    <TableCell>
                      <p
                        className="max-w-[150px] truncate text-sm font-medium text-foreground"
                        title={booking.customerName}
                      >
                        {booking.customerName}
                      </p>
                      <p
                        className="mt-0.5 max-w-[150px] truncate text-xs text-muted-foreground"
                        title={booking.customerEmail}
                      >
                        {booking.customerEmail}
                      </p>
                    </TableCell>

                    <TableCell>
                      <p
                        className="max-w-[150px] truncate text-sm font-medium text-foreground"
                        title={booking.technicianName}
                      >
                        {booking.technicianName}
                      </p>
                      <p
                        className="mt-0.5 max-w-[150px] truncate text-xs text-muted-foreground"
                        title={booking.technicianEmail}
                      >
                        {booking.technicianEmail}
                      </p>
                    </TableCell>

                    <TableCell className="whitespace-nowrap text-sm text-muted-foreground">
                      {formatDate(booking.preferredDate)}
                    </TableCell>

                    <TableCell>
                      <span
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold",
                          status.className
                        )}
                      >
                        <span
                          className={cn("size-1.5 rounded-full", status.dot)}
                        />
                        {status.label}
                      </span>
                    </TableCell>

                    <TableCell>
                      <span
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold",
                          payment.className
                        )}
                      >
                        <span
                          className={cn("size-1.5 rounded-full", payment.dot)}
                        />
                        {payment.label}
                      </span>
                    </TableCell>

                    <TableCell className="pr-5 text-right text-sm font-bold text-foreground sm:pr-6">
                      {formatMoney(booking.finalAmount)}
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      <p className="mt-4 text-xs text-muted-foreground">
        {visibleBookings.length}টি বুকিং দেখানো হচ্ছে
        {filter === "all" ? "" : ` · ${activeTab.label}`} · শুধু পাঠ — গ্রাহক ও
        টেকনিশিয়ানের ড্যাশবোর্ড থেকে বুকিং পরিচালনা করুন।
      </p>
    </div>
  );
}
