"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Ban,
  CalendarCheck,
  CalendarClock,
  CalendarDays,
  CheckCircle2,
  CreditCard,
  Hash,
  Inbox,
  Loader2,
  MapPin,
  RefreshCw,
  TriangleAlert,
  Wrench,
  type LucideIcon,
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
  createCheckoutSession,
  getBookingsByCustomer,
  type Booking,
  type BookingStatus,
  type PaymentStatus,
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

const paymentStyles: Record<
  PaymentStatus,
  { label: string; className: string }
> = {
  unpaid: {
    label: "Unpaid",
    className: "border-rose-200 bg-rose-50 text-rose-700",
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
  const [payingId, setPayingId] = useState<string | null>(null);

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

  async function handlePayNow(booking: Booking) {
    if (payingId) return;

    setPayingId(booking._id);

    try {
      // Create the Stripe Checkout session server-side, then hand the
      // customer over to Stripe's hosted payment page (Test Mode).
      const checkout = await createCheckoutSession(booking._id, customerEmail);
      window.location.href = checkout.url;
    } catch (payError) {
      toast.error(
        payError instanceof Error
          ? payError.message
          : "Could not start the payment."
      );
      setPayingId(null);
    }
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
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
          Customer · Bookings
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          My bookings
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
          Every repair request you have sent, with its live status, price, and
          payment state in one place.
        </p>
      </header>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col sm:flex-row gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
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

      <div className="mt-5">
        {isLoading ? (
          <BookingsSkeleton />
        ) : error ? (
          <ErrorState message={error} onRetry={handleRetry} />
        ) : bookings.length === 0 ? (
          <BookingsEmptyState />
        ) : visibleBookings.length === 0 ? (
          <FilteredEmptyState label={activeTab.label.toLowerCase()} />
        ) : (
          <div className="space-y-5">
            {visibleBookings.map((booking) => (
              <BookingCard
                key={booking._id}
                booking={booking}
                isPaying={payingId === booking._id}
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
  isPaying,
  onCancel,
  onPayNow,
}: {
  booking: Booking;
  isPaying: boolean;
  onCancel: () => void;
  onPayNow: (booking: Booking) => void;
}) {
  return (
    <article
      className="overflow-hidden rounded-2xl border border-orange-100 bg-card shadow-sm transition-all hover:border-orange-200 hover:shadow-md group"
    >
      <div className="flex flex-col lg:flex-row">
        {/* Left: service + request details */}
        <div className="min-w-0 flex-1 p-5 sm:p-6 lg:p-6">
          <div className="flex items-start gap-4">
            <ServiceImage
              src={booking.serviceImage}
              alt={booking.serviceTitle}
              className="size-16 shrink-0 rounded-2xl sm:size-[4.5rem]"
              iconClassName="size-6"
            />

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="truncate text-base font-bold text-foreground sm:text-lg">
                  {booking.serviceTitle}
                </h2>
                {booking.category ? (
                  <span className="rounded-full border border-orange-100 bg-orange-50 px-2 py-0.5 text-[11px] font-semibold text-orange-600">
                    {booking.category}
                  </span>
                ) : null}
              </div>
              <p className="mt-1 truncate text-sm font-medium text-foreground">
                {booking.technicianName}
              </p>
              <p className="truncate text-xs text-muted-foreground">
                {booking.technicianEmail}
              </p>
            </div>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <MetaRow
              icon={CalendarClock}
              label="Requested on"
              value={formatDate(booking.createdAt)}
            />
            <MetaRow
              icon={CalendarDays}
              label="Preferred date"
              value={formatDate(booking.preferredDate)}
            />
            <MetaRow
              icon={MapPin}
              label="Location"
              value={booking.address || "—"}
              className="sm:col-span-2"
            />
          </div>

          {booking.problemDescription ? (
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
              {booking.problemDescription}
            </p>
          ) : null}
        </div>

        {/* Right: summary panel */}
        <aside
          className="flex flex-col gap-4 border-t border-dashed border-orange-200 bg-orange-50/20 p-5 sm:p-6 lg:w-72 lg:shrink-0 lg:border-l lg:border-t-0"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
              <Hash className="size-3.5" />
              {getTicket(booking)}
            </span>
            <StatusBadge status={booking.status} />
          </div>

          <PaymentBadge status={booking.paymentStatus} />

          <div className="space-y-2 border-t border-dashed border-orange-200 pt-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Starting price</span>
              <span className="font-medium text-foreground">
                {formatMoney(booking.basePrice)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Final amount</span>
              <span className="text-base font-bold text-primary">
                {formatMoney(booking.finalAmount)}
              </span>
            </div>
          </div>

          <div className="mt-auto pt-1">
            <BookingActions
              booking={booking}
              isPaying={isPaying}
              onCancel={onCancel}
              onPayNow={onPayNow}
            />
          </div>
        </aside>
      </div>
    </article>
  );
}

function MetaRow({
  icon: Icon,
  label,
  value,
  className,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  className?: string;
}) {
  return (
    <div className={cn("flex items-start gap-2.5", className)}>
      <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-orange-50 text-orange-600">
        <Icon className="size-4" />
      </span>
      <div className="min-w-0">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
          {label}
        </p>
        <p className="mt-0.5 truncate text-sm font-medium text-foreground" title={value}>
          {value}
        </p>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: BookingStatus }) {
  const style = statusStyles[status] ?? statusStyles.requested;

  return (
    <Badge variant="outline" className={cn("gap-1", style.className)}>
      {style.label}
    </Badge>
  );
}

function PaymentBadge({ status }: { status: PaymentStatus }) {
  const style = paymentStyles[status] ?? paymentStyles.unpaid;

  return (
    <Badge
      variant="outline"
      className={cn("w-fit gap-1", style.className)}
    >
      {style.label}
    </Badge>
  );
}

function BookingActions({
  booking,
  isPaying,
  onCancel,
  onPayNow,
}: {
  booking: Booking;
  isPaying: boolean;
  onCancel: () => void;
  onPayNow: (booking: Booking) => void;
}) {
  if (booking.status === "requested") {
    return (
      <Button
        type="button"
        variant="outline"
        onClick={onCancel}
        className="w-full gap-2 rounded-xl border-rose-200 bg-card text-rose-700 hover:bg-rose-50 hover:text-rose-800"
      >
        <Ban className="size-4" />
        Cancel request
      </Button>
    );
  }

  if (booking.status === "completed" && booking.paymentStatus === "unpaid") {
    return (
      <Button
        type="button"
        onClick={() => onPayNow(booking)}
        disabled={isPaying}
        className="w-full gap-2 rounded-xl"
      >
        {isPaying ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          <CreditCard className="size-4" />
        )}
        {isPaying ? "Redirecting to Stripe..." : "Pay now"}
      </Button>
    );
  }

  if (booking.paymentStatus === "paid") {
    return (
      <div
        className="flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 py-2 text-sm font-semibold text-emerald-700"
      >
        <CheckCircle2 className="size-4" />
        Paid
      </div>
    );
  }

  return (
    <p
      className="w-full rounded-xl border border-dashed border-orange-200 py-2 text-center text-xs font-medium text-muted-foreground"
    >
      No action needed
    </p>
  );
}

function BookingsSkeleton() {
  return (
    <div className="space-y-5">
      {Array.from({ length: 3 }).map((_, index) => (
        <div
          key={index}
          className="overflow-hidden rounded-2xl border border-orange-100 bg-card shadow-sm transition hover:border-orange-200 hover:shadow-md"
        >
          <div className="flex flex-col lg:flex-row">
            <div className="flex-1 space-y-5 p-5 sm:p-6 lg:p-6">
              <div className="flex items-start gap-4">
                <Skeleton className="size-16 shrink-0 rounded-2xl" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-5 w-1/3" />
                  <Skeleton className="h-3 w-1/4" />
                  <Skeleton className="h-3 w-2/5" />
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <Skeleton className="h-12 rounded-xl" />
                <Skeleton className="h-12 rounded-xl" />
                <Skeleton className="h-12 rounded-xl sm:col-span-2" />
              </div>
            </div>
            <div
              className="flex flex-col gap-4 border-t border-dashed border-orange-200 p-5 sm:p-6 lg:w-72 lg:border-l lg:border-t-0"
            >
              <Skeleton className="h-5 w-2/3" />
              <Skeleton className="h-6 w-24 rounded-full" />
              <Skeleton className="h-12 w-full" />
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
    <div
      className="rounded-2xl border border-dashed border-orange-200 bg-card p-8 text-center shadow-sm"
    >
      <span
        className="flex size-11 items-center justify-center rounded-2xl bg-orange-50 text-orange-500"
      >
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
    <div
      className="rounded-3xl border border-dashed border-orange-200 bg-card p-10 text-center shadow-sm"
    >
      <span
        className="flex size-12 items-center justify-center rounded-2xl bg-orange-50 text-orange-500"
      >
        <CalendarCheck className="size-6" />
      </span>
      <h2 className="mt-3 text-sm font-semibold text-foreground">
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
    <div
      className="rounded-3xl border border-dashed border-rose-200 bg-card p-10 text-center shadow-sm"
    >
      <span
        className="flex size-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-500"
      >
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
