"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Ban,
  CalendarCheck,
  CheckCircle2,
  Inbox,
  Loader2,
  RefreshCw,
  TriangleAlert,
  Wrench,
} from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { ServiceImage } from "@/components/services/service-image";
import { useSession } from "@/lib/auth-client";
import {
  cancelBooking,
  getBookingsByCustomer,
  type Booking,
  type BookingStatus,
  type PaymentStatus,
} from "@/lib/actions/bookings";
import { cn } from "@/lib/utils";

const statusStyles: Record<
  BookingStatus,
  { label: string; className: string; dotClassName: string }
> = {
  requested: {
    label: "Requested",
    className: "border-blue-200/80 bg-blue-50 text-blue-700",
    dotClassName: "bg-blue-500",
  },
  accepted: {
    label: "Accepted",
    className: "border-indigo-200/80 bg-indigo-50 text-indigo-700",
    dotClassName: "bg-indigo-500",
  },
  "in-progress": {
    label: "In Progress",
    className: "border-amber-200/80 bg-amber-50 text-amber-700",
    dotClassName: "bg-amber-500",
  },
  completed: {
    label: "Completed",
    className: "border-emerald-200/80 bg-emerald-50 text-emerald-700",
    dotClassName: "bg-emerald-500",
  },
  rejected: {
    label: "Rejected",
    className: "border-rose-200/80 bg-rose-50 text-rose-700",
    dotClassName: "bg-rose-500",
  },
  cancelled: {
    label: "Cancelled",
    className: "border-stone-200 bg-stone-100 text-stone-600",
    dotClassName: "bg-stone-400",
  },
};

const paymentStyles: Record<
  PaymentStatus,
  { label: string; className: string }
> = {
  unpaid: {
    label: "Unpaid",
    className: "border-stone-200 bg-stone-50 text-stone-700",
  },
  paid: {
    label: "Paid",
    className: "border-emerald-200 bg-emerald-50 text-emerald-700",
  },
};

const filterTabs = [
  { id: "all", label: "All" },
  { id: "active", label: "Active" },
  { id: "to-pay", label: "To pay" },
  { id: "paid", label: "Paid" },
  { id: "closed", label: "Closed" },
] as const;

type FilterId = (typeof filterTabs)[number]["id"];

const activeStatuses: BookingStatus[] = [
  "requested",
  "accepted",
  "in-progress",
];

function matchesFilter(booking: Booking, filter: FilterId) {
  if (filter === "all") return true;

  if (filter === "active") {
    return activeStatuses.includes(booking.status);
  }

  if (filter === "to-pay") {
    return booking.status === "completed" && booking.paymentStatus === "unpaid";
  }

  if (filter === "paid") {
    return booking.paymentStatus === "paid";
  }

  // Closed
  return booking.status === "rejected" || booking.status === "cancelled";
}

function formatDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

function formatMoney(value: number) {
  return `$${Number(value || 0).toLocaleString("en-US", {
    maximumFractionDigits: 2,
  })}`;
}

function getTechnicianName(name: string) {
  const value = (name || "").trim();

  if (!value) {
    return "FixMate Technician";
  }

  return value.charAt(0).toUpperCase() + value.slice(1);
}

function getTicket(booking: Booking) {
  return `#${booking._id.slice(-6).toUpperCase()}`;
}

export default function CustomerBookingsPage() {
  const { data: session, isPending } = useSession();
  const customerEmail = session?.user?.email || "";

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [filter, setFilter] = useState<FilterId>("all");

  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null);
  const [isCancelling, setIsCancelling] = useState(false);

  useEffect(() => {
    if (isPending) return;

    let cancelled = false;

    async function loadBookings() {
      // Wait one microtask so state updates happen after the effect body.
      await Promise.resolve();

      if (cancelled) return;

      if (!customerEmail) {
        setBookings([]);
        setError(null);
        setIsLoading(false);
        return;
      }

      try {
        const data = await getBookingsByCustomer(customerEmail);

        if (!cancelled) {
          setBookings(data);
          setError(null);
        }
      } catch (loadError) {
        if (!cancelled) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Could not load your bookings."
          );
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    loadBookings();

    return () => {
      cancelled = true;
    };
  }, [customerEmail, isPending, reloadKey]);

  function handleRetry() {
    setIsLoading(true);
    setError(null);
    setReloadKey((current) => current + 1);
  }

  async function handleConfirmCancel() {
    if (!cancelTarget) return;

    setIsCancelling(true);

    try {
      await cancelBooking(cancelTarget._id, customerEmail);
      setBookings((current) =>
        current.map((booking) =>
          booking._id === cancelTarget._id
            ? { ...booking, status: "cancelled" as const }
            : booking
        )
      );
      toast.success("Booking cancelled.");
      setCancelTarget(null);
    } catch (cancelError) {
      toast.error(
        cancelError instanceof Error
          ? cancelError.message
          : "Could not cancel the booking."
      );
    } finally {
      setIsCancelling(false);
    }
  }

  function handlePayNow() {
    toast.info(
      "Online payment is not connected yet. Please contact your technician to pay."
    );
  }

  function countFor(filterId: FilterId) {
    return bookings.filter((booking) => matchesFilter(booking, filterId)).length;
  }

  const visibleBookings = bookings.filter((booking) =>
    matchesFilter(booking, filter)
  );

  const activeTab = filterTabs.find((tab) => tab.id === filter) ?? filterTabs[0];

  return (
    <div>
      <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            My bookings
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Track each repair from request to payment.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start lg:self-auto">
          <div className="flex max-w-full items-center gap-1 overflow-x-auto rounded-xl border border-border bg-card p-1 shadow-xs [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {filterTabs.map((tab) => {
              const isActive = filter === tab.id;

              return (
                <button
                  key={tab.id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setFilter(tab.id)}
                  className={cn(
                    "inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition",
                    isActive
                      ? "bg-primary text-primary-foreground shadow-xs"
                      : "text-muted-foreground hover:bg-accent/50 hover:text-foreground"
                  )}
                >
                  <span>{tab.label}</span>
                  <span
                    className={cn(
                      "text-xs tabular-nums",
                      isActive
                        ? "text-primary-foreground/90"
                        : "text-muted-foreground/80"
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
            size="icon"
            onClick={handleRetry}
            disabled={isLoading}
            aria-label="Refresh bookings"
            className="size-9 shrink-0 rounded-xl border-border bg-card text-muted-foreground hover:bg-accent/60 hover:text-foreground"
          >
            <RefreshCw className={cn("size-4", isLoading && "animate-spin")} />
          </Button>
        </div>
      </header>

      <div className="mt-6">
        {isLoading ? (
          <BookingsSkeleton />
        ) : error ? (
          <ErrorState message={error} onRetry={handleRetry} />
        ) : bookings.length === 0 ? (
          <BookingsEmptyState />
        ) : visibleBookings.length === 0 ? (
          <FilteredEmptyState label={activeTab.label.toLowerCase()} />
        ) : (
          <div className="space-y-4">
            {visibleBookings.map((booking) => (
              <BookingCard
                key={booking._id}
                booking={booking}
                onCancel={() => setCancelTarget(booking)}
                onPayNow={handlePayNow}
              />
            ))}
          </div>
        )}
      </div>

      <Dialog
        open={Boolean(cancelTarget)}
        onOpenChange={(open) => {
          if (!open && !isCancelling) setCancelTarget(null);
        }}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Cancel this request?</DialogTitle>
            <DialogDescription>
              Your request for{" "}
              <span className="font-semibold text-foreground">
                {cancelTarget?.serviceTitle}
              </span>{" "}
              will be marked as cancelled. This cannot be undone.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setCancelTarget(null)}
              disabled={isCancelling}
              className="border-orange-200 text-orange-700 hover:bg-orange-50 hover:text-orange-800"
            >
              Keep request
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={handleConfirmCancel}
              disabled={isCancelling}
            >
              {isCancelling ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Ban className="size-4" />
              )}
              {isCancelling ? "Cancelling..." : "Yes, cancel"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function BookingCard({
  booking,
  onCancel,
  onPayNow,
}: {
  booking: Booking;
  onCancel: () => void;
  onPayNow: () => void;
}) {
  const isFinalPrice =
    booking.status === "completed" ||
    (booking.finalAmount > 0 && booking.finalAmount !== booking.basePrice);
  const displayPrice = isFinalPrice ? booking.finalAmount : booking.basePrice;
  const note = booking.problemDescription || booking.address;

  return (
    <article className="relative overflow-hidden rounded-2xl border border-border bg-card shadow-xs transition hover:border-orange-200 hover:shadow-sm">
      <div className="flex flex-col md:flex-row">
        {/* Left: service + request details */}
        <div className="min-w-0 flex-1 p-5 sm:p-6">
          <div className="flex items-start gap-4">
            <ServiceImage
              src={booking.serviceImage}
              alt={booking.serviceTitle}
              className="h-16 w-20 shrink-0 rounded-xl border border-border/70 sm:w-24"
              iconClassName="size-6"
            />

            <div className="min-w-0 flex-1">
              <h2 className="truncate text-base font-bold text-foreground sm:text-[17px]">
                {booking.serviceTitle}
              </h2>
              <p className="mt-0.5 truncate text-sm text-muted-foreground">
                {getTechnicianName(booking.technicianName)}
                {booking.technicianEmail ? `, ${booking.technicianEmail}` : ""}
              </p>

              <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-xs sm:text-[13px]">
                <span>
                  <span className="text-muted-foreground">Requested </span>
                  <span className="font-semibold text-foreground">
                    {formatDate(booking.createdAt)}
                  </span>
                </span>
                <span>
                  <span className="text-muted-foreground">Preferred </span>
                  <span className="font-semibold text-foreground">
                    {formatDate(booking.preferredDate)}
                  </span>
                </span>
              </div>
            </div>
          </div>

          {note ? (
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
              {note}
            </p>
          ) : null}
        </div>

        {/* Right: ticket summary panel */}
        <aside className="relative flex flex-col justify-between gap-4 border-t border-dashed border-border p-5 sm:p-6 md:w-64 md:shrink-0 md:border-l md:border-t-0 lg:w-72">
          {/* Semicircular ticket cutout notches */}
          <span
            aria-hidden
            className="pointer-events-none absolute -left-2.5 -top-2.5 hidden size-5 rounded-full border border-border bg-background md:block"
          />
          <span
            aria-hidden
            className="pointer-events-none absolute -bottom-2.5 -left-2.5 hidden size-5 rounded-full border border-border bg-background md:block"
          />

          <div className="space-y-2.5">
            <p className="text-xs font-medium text-muted-foreground">
              Ticket {getTicket(booking)}
            </p>

            <div className="flex flex-wrap items-center gap-1.5">
              <StatusBadge status={booking.status} />
              <PaymentBadge status={booking.paymentStatus} />
            </div>
          </div>

          <div className="space-y-0.5">
            <p className="text-xs text-muted-foreground">
              {isFinalPrice ? "Final amount" : "Starting price"}
            </p>
            <p className="text-2xl font-bold tracking-tight text-foreground">
              {formatMoney(displayPrice)}
            </p>
          </div>

          <BookingActions
            booking={booking}
            onCancel={onCancel}
            onPayNow={onPayNow}
          />
        </aside>
      </div>
    </article>
  );
}

function StatusBadge({ status }: { status: BookingStatus }) {
  const style = statusStyles[status] ?? statusStyles.requested;

  return (
    <Badge
      variant="outline"
      className={cn("gap-1.5 rounded-full px-2.5 py-0.5 font-medium", style.className)}
    >
      <span className={cn("size-1.5 rounded-full", style.dotClassName)} />
      {style.label}
    </Badge>
  );
}

function PaymentBadge({ status }: { status: PaymentStatus }) {
  const style = paymentStyles[status] ?? paymentStyles.unpaid;

  return (
    <Badge
      variant="outline"
      className={cn("rounded-full px-2.5 py-0.5 font-medium", style.className)}
    >
      {style.label}
    </Badge>
  );
}

function BookingActions({
  booking,
  onCancel,
  onPayNow,
}: {
  booking: Booking;
  onCancel: () => void;
  onPayNow: () => void;
}) {
  if (booking.status === "requested") {
    return (
      <Button
        type="button"
        variant="outline"
        onClick={onCancel}
        className="h-10 w-full rounded-xl border-stone-200 bg-card font-semibold text-foreground hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
      >
        Cancel request
      </Button>
    );
  }

  if (booking.status === "completed" && booking.paymentStatus === "unpaid") {
    return (
      <Button
        type="button"
        onClick={onPayNow}
        className="h-10 w-full rounded-xl font-semibold shadow-xs"
      >
        Pay now
      </Button>
    );
  }

  if (booking.paymentStatus === "paid") {
    return (
      <div className="flex h-10 w-full items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 text-sm font-semibold text-emerald-700">
        <CheckCircle2 className="size-4" />
        Paid
      </div>
    );
  }

  return null;
}

function BookingsSkeleton() {
  return (
    <div className="space-y-4">
      {Array.from({ length: 3 }).map((_, index) => (
        <div
          key={index}
          className="overflow-hidden rounded-2xl border border-border bg-card shadow-xs"
        >
          <div className="flex flex-col md:flex-row">
            <div className="flex-1 space-y-4 p-5 sm:p-6">
              <div className="flex items-start gap-4">
                <Skeleton className="h-16 w-20 shrink-0 rounded-xl sm:w-24" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-5 w-48" />
                  <Skeleton className="h-4 w-56" />
                  <Skeleton className="h-3.5 w-64" />
                </div>
              </div>
              <Skeleton className="h-4 w-3/4" />
            </div>
            <div className="space-y-3 border-t border-dashed border-border p-5 sm:p-6 md:w-64 md:border-l md:border-t-0 lg:w-72">
              <Skeleton className="h-3.5 w-24" />
              <div className="flex gap-2">
                <Skeleton className="h-6 w-20 rounded-full" />
                <Skeleton className="h-6 w-16 rounded-full" />
              </div>
              <div className="space-y-1 pt-1">
                <Skeleton className="h-3 w-20" />
                <Skeleton className="h-7 w-14" />
              </div>
              <Skeleton className="h-10 w-full rounded-xl" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function FilteredEmptyState({ label }: { label: string }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-orange-200 bg-card px-6 py-12 text-center shadow-sm">
      <span className="flex size-11 items-center justify-center rounded-2xl bg-orange-50 text-orange-500">
        <Inbox className="size-5" />
      </span>
      <h2 className="mt-3 text-sm font-semibold text-foreground">
        No {label} bookings
      </h2>
      <p className="mt-1 max-w-md text-sm text-muted-foreground">
        Try another filter to see the rest of your repair requests.
      </p>
    </div>
  );
}

function BookingsEmptyState() {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-orange-200 bg-card px-6 py-14 text-center shadow-sm">
      <span className="flex size-12 items-center justify-center rounded-2xl bg-orange-50 text-orange-500">
        <CalendarCheck className="size-6" />
      </span>
      <h2 className="mt-4 text-sm font-semibold text-foreground">
        No bookings yet
      </h2>
      <p className="mt-1 max-w-md text-sm leading-relaxed text-muted-foreground">
        When you request a repair, it will appear here with its live status and
        payment state.
      </p>
      <Link
        href="/services"
        className={cn(
          buttonVariants(),
          "mt-5 h-10 gap-2 rounded-xl px-4 text-sm font-semibold"
        )}
      >
        <Wrench className="size-4" />
        Browse services
      </Link>
    </div>
  );
}

function ErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-rose-200 bg-card px-6 py-14 text-center shadow-sm">
      <span className="flex size-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-500">
        <TriangleAlert className="size-6" />
      </span>
      <h2 className="mt-4 text-sm font-semibold text-foreground">
        Could not load your bookings
      </h2>
      <p className="mt-1 max-w-md text-sm leading-relaxed text-muted-foreground">
        {message}
      </p>
      <Button
        type="button"
        variant="outline"
        onClick={onRetry}
        className="mt-5 rounded-xl border-orange-200 text-orange-700 hover:bg-orange-50 hover:text-orange-800"
      >
        <RefreshCw className="size-4" />
        Try again
      </Button>
    </div>
  );
}
