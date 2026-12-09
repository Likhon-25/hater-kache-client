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

type StatusFilter = "all" | BookingStatus;

const filterTabs: { id: StatusFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "requested", label: "Requested" },
  { id: "accepted", label: "Accepted" },
  { id: "in-progress", label: "In Progress" },
  { id: "completed", label: "Completed" },
  { id: "rejected", label: "Rejected" },
  { id: "cancelled", label: "Cancelled" },
];

const statusStyles: Record<
  BookingStatus,
  { label: string; className: string; dot: string }
> = {
  requested: {
    label: "Requested",
    className: "border-blue-200 bg-blue-50 text-blue-700",
    dot: "bg-blue-500",
  },
  accepted: {
    label: "Accepted",
    className: "border-purple-200 bg-purple-50 text-purple-700",
    dot: "bg-purple-500",
  },
  "in-progress": {
    label: "In Progress",
    className: "border-amber-200 bg-amber-50 text-amber-700",
    dot: "bg-amber-500",
  },
  completed: {
    label: "Completed",
    className: "border-emerald-200 bg-emerald-50 text-emerald-700",
    dot: "bg-emerald-500",
  },
  rejected: {
    label: "Rejected",
    className: "border-rose-200 bg-rose-50 text-rose-700",
    dot: "bg-rose-500",
  },
  cancelled: {
    label: "Cancelled",
    className: "border-stone-200 bg-stone-100 text-stone-600",
    dot: "bg-stone-400",
  },
};

const paymentStyles: Record<
  PaymentStatus,
  { label: string; className: string; dot: string }
> = {
  unpaid: {
    label: "Unpaid",
    className: "border-rose-200 bg-rose-50 text-rose-700",
    dot: "bg-rose-500",
  },
  paid: {
    label: "Paid",
    className: "border-emerald-200 bg-emerald-50 text-emerald-700",
    dot: "bg-emerald-500",
  },
};

function formatDate(value?: string) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-GB", {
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
            error instanceof Error
              ? error.message
              : "Could not load bookings."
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
        eyebrow="Admin · Bookings"
        title="All bookings"
        description="Every repair job on the platform. This is a read-only view, so bookings cannot be changed from here."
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
                    : "border-orange-100 bg-card text-muted-foreground hover:border-orange-200 hover:text-foreground"
                )}
              >
                {tab.label}
                <span
                  className={cn(
                    "rounded-full px-1.5 text-[11px] font-bold",
                    isActive
                      ? "bg-white/25 text-primary-foreground"
                      : "bg-orange-50 text-orange-600"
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
          className="shrink-0 self-start rounded-xl border-orange-200 bg-card text-orange-700 hover:bg-orange-50 hover:text-orange-800 sm:self-auto"
        >
          <RefreshCw className={cn("size-3.5", isLoading && "animate-spin")} />
          Refresh
        </Button>
      </div>

      <div className="mt-4 overflow-hidden rounded-2xl border border-orange-100 bg-card shadow-sm">
        <Table className="min-w-[1040px]">
          <TableHeader>
            <TableRow className="border-orange-100 bg-orange-50/50 hover:bg-orange-50/50">
              <TableHead className="pl-5 sm:pl-6">Ticket</TableHead>
              <TableHead>Service</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Technician</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Payment</TableHead>
              <TableHead className="pr-5 text-right sm:pr-6">
                Amount
              </TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {isLoading ? (
              <TableRow className="border-orange-100 hover:bg-transparent">
                <TableCell colSpan={8} className="py-12 text-center">
                  <Loader2 className="mx-auto size-5 animate-spin text-orange-500" />
                  <p className="mt-2 text-xs text-muted-foreground">
                    Loading bookings...
                  </p>
                </TableCell>
              </TableRow>
            ) : hasError ? (
              <TableRow className="border-orange-100 hover:bg-transparent">
                <TableCell colSpan={8} className="py-12 text-center">
                  <p className="text-sm font-semibold text-foreground">
                    Could not load bookings
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Please check your connection and try again.
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleRetry}
                    className="mt-4 gap-1.5 rounded-xl border-orange-200 text-orange-700 hover:bg-orange-50 hover:text-orange-800"
                  >
                    <RefreshCw className="size-3.5" />
                    Try again
                  </Button>
                </TableCell>
              </TableRow>
            ) : visibleBookings.length === 0 ? (
              <TableRow className="border-orange-100 hover:bg-transparent">
                <TableCell colSpan={8} className="py-12 text-center">
                  <span className="mx-auto flex size-11 items-center justify-center rounded-2xl bg-orange-50 text-orange-500">
                    <Inbox className="size-5" />
                  </span>
                  <p className="mt-3 text-sm font-semibold text-foreground">
                    {bookings.length === 0
                      ? "No bookings yet"
                      : `No ${activeTab.label.toLowerCase()} bookings`}
                  </p>
                  <p className="mx-auto mt-1 max-w-sm text-xs leading-relaxed text-muted-foreground">
                    {bookings.length === 0
                      ? "Repair requests from customers will appear here."
                      : "Try a different status filter to see other bookings."}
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
                    className="border-orange-100 hover:bg-orange-50/40"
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
                        {booking.category}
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
        Showing {visibleBookings.length}{" "}
        {visibleBookings.length === 1 ? "booking" : "bookings"}
        {filter === "all" ? "" : ` · ${activeTab.label.toLowerCase()}`} ·
        Read-only — manage bookings from the customer and technician dashboards.
      </p>
    </div>
  );
}
