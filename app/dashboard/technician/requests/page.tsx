"use client";

import { useEffect, useState } from "react";
import {
  CheckCircle2,
  Clock,
  Inbox,
  Loader2,
  Pencil,
  Play,
  RefreshCw,
  ThumbsDown,
  ThumbsUp,
} from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { DashboardPageHeader } from "@/components/dashboard/dashboard-ui";
import { ServiceImage } from "@/components/services/service-image";
import { useSession } from "@/lib/auth-client";
import {
  getBookingsByTechnician,
  updateBookingStatus,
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
  { id: "requested", label: "Requested" },
  { id: "accepted", label: "Accepted" },
  { id: "in-progress", label: "In Progress" },
  { id: "completed", label: "Completed" },
] as const;

type FilterId = (typeof filterTabs)[number]["id"];

function matchesFilter(booking: Booking, filter: FilterId) {
  if (filter === "all") return true;
  return booking.status === filter;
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

function getCustomerName(name: string) {
  const value = (name || "").trim();
  if (!value) return "Customer";
  return value.charAt(0).toUpperCase() + value.slice(1);
}

const successMessages: Partial<Record<BookingStatus, string>> = {
  accepted: "Request accepted.",
  rejected: "Request rejected.",
  "in-progress": "Work started.",
  completed: "Job marked as completed.",
};

export default function ServiceRequestsPage() {
  const { data: session, isPending } = useSession();
  const technicianEmail = session?.user?.email || "";

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [workingId, setWorkingId] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [filter, setFilter] = useState<FilterId>("all");

  // Mark completed modal
  const [completeTarget, setCompleteTarget] = useState<Booking | null>(null);
  const [isCompleting, setIsCompleting] = useState(false);

  useEffect(() => {
    if (isPending) return;

    let cancelled = false;

    async function loadBookings() {
      // Wait one microtask so state updates happen after the effect body.
      await Promise.resolve();

      if (cancelled) return;

      if (!technicianEmail) {
        setBookings([]);
        setIsLoading(false);
        return;
      }

      try {
        const data = await getBookingsByTechnician(technicianEmail);
        if (!cancelled) setBookings(data);
      } catch (error) {
        if (!cancelled) {
          toast.error(
            error instanceof Error
              ? error.message
              : "Could not load your requests."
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
  }, [isPending, technicianEmail, reloadKey]);

  function handleRefresh() {
    setIsLoading(true);
    setReloadKey((current) => current + 1);
  }

  async function changeStatus(
    booking: Booking,
    status: BookingStatus,
    finalAmount?: number
  ) {
    setWorkingId(booking._id);

    try {
      const result = await updateBookingStatus(
        booking._id,
        technicianEmail,
        status,
        finalAmount
      );

      setBookings((current) =>
        current.map((item) =>
          item._id === booking._id
            ? {
                ...item,
                status: result.status,
                finalAmount: result.finalAmount,
              }
            : item
        )
      );

      toast.success(successMessages[status] || "Request updated.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not update the request."
      );
    } finally {
      setWorkingId(null);
    }
  }

  async function handleCompleteSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!completeTarget) return;

    const amount = Number(new FormData(event.currentTarget).get("finalAmount"));

    if (!amount || amount <= 0) {
      toast.error("Final amount must be a positive number.");
      return;
    }

    setIsCompleting(true);

    try {
      await changeStatus(completeTarget, "completed", amount);
      setCompleteTarget(null);
    } finally {
      setIsCompleting(false);
    }
  }

  function countFor(filterId: FilterId) {
    return bookings.filter((booking) => matchesFilter(booking, filterId)).length;
  }

  const visibleBookings = bookings.filter((booking) =>
    matchesFilter(booking, filter)
  );

  const activeTab = filterTabs.find((tab) => tab.id === filter) ?? filterTabs[0];

  const pendingCount = countFor("requested");

  return (
    <div>
      <DashboardPageHeader
        eyebrow="Technician · Requests"
        title="Manage Requests"
        description="Accept new customer requests, start the work, and close a job with its final amount."
        icon={Inbox}
      />

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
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
          onClick={handleRefresh}
          disabled={isLoading}
          className="shrink-0 self-start rounded-xl border-orange-200 bg-card text-orange-700 hover:bg-orange-50 hover:text-orange-800 sm:self-auto"
        >
          <RefreshCw
            className={cn("size-3.5", isLoading && "animate-spin")}
          />
          Refresh
        </Button>
      </div>

      <Card className="mt-5 rounded-3xl border border-orange-100 bg-card shadow-sm ring-0">
        <CardHeader className="gap-1 border-b border-orange-100 pb-4">
          <CardTitle className="text-lg">Incoming requests</CardTitle>
          <CardDescription>
            {pendingCount > 0
              ? `${pendingCount} ${pendingCount === 1 ? "request is" : "requests are"} waiting for your response.`
              : "Requests you have not answered yet will show here."}
          </CardDescription>
          <CardAction>
            <span className="rounded-full border border-orange-200 bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-600">
              {isLoading ? "…" : `${visibleBookings.length} shown`}
            </span>
          </CardAction>
        </CardHeader>

        <CardContent className="px-0">
          {isLoading ? (
            <div className="space-y-3 p-4 sm:p-6">
              {Array.from({ length: 3 }).map((_, index) => (
                <div
                  key={index}
                  className="flex items-center gap-3 rounded-xl border border-orange-100 p-3"
                >
                  <Skeleton className="size-10 shrink-0 rounded-xl" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-1/3" />
                    <Skeleton className="h-3 w-1/2" />
                  </div>
                  <Skeleton className="h-8 w-24 rounded-lg" />
                </div>
              ))}
            </div>
          ) : bookings.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-orange-50 text-orange-500">
                <Inbox className="size-6" />
              </span>
              <h2 className="mt-4 text-sm font-semibold text-foreground">
                {technicianEmail ? "No requests yet" : "Sign in to see requests"}
              </h2>
              <p className="mt-1 max-w-md text-sm leading-relaxed text-muted-foreground">
                {technicianEmail
                  ? "When a customer requests one of your services, it will appear here."
                  : "Sign in as a technician to manage customer requests."}
              </p>
            </div>
          ) : visibleBookings.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-orange-50 text-orange-500">
                <Clock className="size-6" />
              </span>
              <h2 className="mt-4 text-sm font-semibold text-foreground">
                No {activeTab.label.toLowerCase()} requests
              </h2>
              <p className="mt-1 max-w-md text-sm text-muted-foreground">
                Try another filter to see the rest of your requests.
              </p>
            </div>
          ) : (
            <>
              {/* Desktop table */}
              <div className="hidden overflow-x-auto md:block">
                <Table className="min-w-[1000px]">
                  <TableHeader>
                    <TableRow className="border-orange-100 bg-orange-50/50 hover:bg-orange-50/50">
                      <TableHead className="pl-4 sm:pl-6">Service</TableHead>
                      <TableHead>Customer</TableHead>
                      <TableHead>Address</TableHead>
                      <TableHead>Preferred date</TableHead>
                      <TableHead>Problem</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Payment</TableHead>
                      <TableHead className="pr-4 text-right sm:pr-6">
                        Actions
                      </TableHead>
                    </TableRow>
                  </TableHeader>

                  <TableBody>
                    {visibleBookings.map((booking) => (
                      <TableRow
                        key={booking._id}
                        className="border-orange-100 hover:bg-orange-50/40"
                      >
                        <TableCell className="pl-4 sm:pl-6">
                          <div className="flex items-center gap-3">
                            <ServiceImage
                              src={booking.serviceImage}
                              alt={booking.serviceTitle}
                              className="size-10 shrink-0 rounded-xl"
                              iconClassName="size-4"
                            />
                            <div className="min-w-0">
                              <p className="max-w-44 truncate text-sm font-semibold text-foreground">
                                {booking.serviceTitle}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {booking.category}
                              </p>
                            </div>
                          </div>
                        </TableCell>

                        <TableCell>
                          <p className="max-w-40 truncate text-sm font-medium text-foreground">
                            {getCustomerName(booking.customerName)}
                          </p>
                          <p className="max-w-40 truncate text-xs text-muted-foreground">
                            {booking.customerPhone}
                          </p>
                        </TableCell>

                        <TableCell>
                          <p
                            className="max-w-44 truncate text-sm text-muted-foreground"
                            title={booking.address}
                          >
                            {booking.address || "—"}
                          </p>
                        </TableCell>

                        <TableCell className="whitespace-nowrap text-sm text-foreground">
                          {formatDate(booking.preferredDate)}
                        </TableCell>

                        <TableCell>
                          <p
                            className="max-w-56 truncate text-sm text-muted-foreground"
                            title={booking.problemDescription}
                          >
                            {booking.problemDescription}
                          </p>
                        </TableCell>

                        <TableCell>
                          <StatusBadge status={booking.status} />
                        </TableCell>

                        <TableCell>
                          {booking.status === "completed" ? (
                            <PaymentBadge status={booking.paymentStatus} />
                          ) : (
                            <span className="text-xs text-muted-foreground">—</span>
                          )}
                        </TableCell>

                        <TableCell className="pr-4 text-right sm:pr-6">
                          <div className="flex justify-end">
                            <RequestActions
                              booking={booking}
                              disabled={workingId === booking._id}
                              onAccept={() => changeStatus(booking, "accepted")}
                              onReject={() => changeStatus(booking, "rejected")}
                              onStart={() =>
                                changeStatus(booking, "in-progress")
                              }
                              onComplete={() => setCompleteTarget(booking)}
                            />
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Mobile cards */}
              <div className="space-y-3 p-4 md:hidden">
                {visibleBookings.map((booking) => (
                  <div
                    key={booking._id}
                    className="rounded-2xl border border-orange-100 p-4"
                  >
                    <div className="flex items-start gap-3">
                      <ServiceImage
                        src={booking.serviceImage}
                        alt={booking.serviceTitle}
                        className="size-12 shrink-0 rounded-xl"
                        iconClassName="size-4"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold text-foreground">
                          {booking.serviceTitle}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {getCustomerName(booking.customerName)} ·{" "}
                          {booking.customerPhone}
                        </p>
                      </div>
                      <StatusBadge status={booking.status} />
                    </div>

                    <dl className="mt-3 space-y-2 border-t border-orange-100 pt-3 text-xs">
                      <div className="flex gap-2">
                        <dt className="w-24 shrink-0 text-muted-foreground">
                          Preferred date
                        </dt>
                        <dd className="font-medium text-foreground">
                          {formatDate(booking.preferredDate)}
                        </dd>
                      </div>
                      <div className="flex gap-2">
                        <dt className="w-24 shrink-0 text-muted-foreground">
                          Address
                        </dt>
                        <dd className="font-medium text-foreground">
                          {booking.address || "—"}
                        </dd>
                      </div>
                      <div className="flex gap-2">
                        <dt className="w-24 shrink-0 text-muted-foreground">
                          Problem
                        </dt>
                        <dd className="text-foreground">
                          {booking.problemDescription}
                        </dd>
                      </div>
                      {booking.status === "completed" ? (
                        <div className="flex items-center gap-2">
                          <dt className="w-24 shrink-0 text-muted-foreground">
                            Payment
                          </dt>
                          <dd>
                            <PaymentBadge status={booking.paymentStatus} />
                          </dd>
                        </div>
                      ) : null}
                    </dl>

                    <div className="mt-3 flex justify-end">
                      <RequestActions
                        booking={booking}
                        disabled={workingId === booking._id}
                        onAccept={() => changeStatus(booking, "accepted")}
                        onReject={() => changeStatus(booking, "rejected")}
                        onStart={() => changeStatus(booking, "in-progress")}
                        onComplete={() => setCompleteTarget(booking)}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </CardContent>

        <CardFooter className="flex-col items-start justify-between gap-1 border-orange-100 text-xs text-muted-foreground sm:flex-row sm:items-center">
          <span>
            Showing {isLoading ? "…" : visibleBookings.length}{" "}
            {visibleBookings.length === 1 ? "request" : "requests"}
          </span>
          <span className="hidden sm:inline">
            Customers can cancel a request before you accept it.
          </span>
        </CardFooter>
      </Card>

      <Dialog
        open={Boolean(completeTarget)}
        onOpenChange={(open) => {
          if (!open && !isCompleting) setCompleteTarget(null);
        }}
      >
        <DialogContent className="max-w-md">
          <form onSubmit={handleCompleteSubmit}>
            <DialogHeader>
              <DialogTitle>Mark job as completed</DialogTitle>
              <DialogDescription>
                Enter the final amount for{" "}
                <span className="font-semibold text-foreground">
                  {completeTarget?.serviceTitle}
                </span>
                . It is pre-filled with the base price.
              </DialogDescription>
            </DialogHeader>

            <div className="mt-4 space-y-2">
              <Label htmlFor="final-amount">Final amount (USD)</Label>
              <Input
                id="final-amount"
                name="finalAmount"
                type="number"
                min="0.01"
                step="0.01"
                defaultValue={completeTarget?.basePrice ?? 0}
                required
                autoFocus
                className="h-11 rounded-xl border-orange-100 bg-orange-50/30 text-sm focus-visible:border-orange-300 focus-visible:ring-orange-200"
              />
              <p className="text-xs text-muted-foreground">
                Base price was{" "}
                {formatMoney(completeTarget?.basePrice ?? 0)}.
              </p>
            </div>

            <DialogFooter className="mt-5">
              <Button
                type="button"
                variant="outline"
                onClick={() => setCompleteTarget(null)}
                disabled={isCompleting}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isCompleting}>
                {isCompleting ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="size-4" />
                )}
                {isCompleting ? "Saving..." : "Complete job"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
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
    <Badge variant="outline" className={cn("gap-1", style.className)}>
      {style.label}
    </Badge>
  );
}

function RequestActions({
  booking,
  disabled,
  onAccept,
  onReject,
  onStart,
  onComplete,
}: {
  booking: Booking;
  disabled: boolean;
  onAccept: () => void;
  onReject: () => void;
  onStart: () => void;
  onComplete: () => void;
}) {
  if (booking.status === "requested") {
    return (
      <div className="flex gap-2">
        <Button
          type="button"
          size="sm"
          onClick={onAccept}
          disabled={disabled}
          className="gap-1.5 rounded-lg"
        >
          <ThumbsUp className="size-3.5" />
          Accept
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onReject}
          disabled={disabled}
          className="gap-1.5 rounded-lg border-rose-200 bg-rose-50/60 text-rose-700 hover:bg-rose-100 hover:text-rose-800"
        >
          <ThumbsDown className="size-3.5" />
          Reject
        </Button>
      </div>
    );
  }

  if (booking.status === "accepted") {
    return (
      <Button
        type="button"
        size="sm"
        onClick={onStart}
        disabled={disabled}
        className="gap-1.5 rounded-lg"
      >
        <Play className="size-3.5" />
        Start Work
      </Button>
    );
  }

  if (booking.status === "in-progress") {
    return (
      <Button
        type="button"
        size="sm"
        onClick={onComplete}
        disabled={disabled}
        className="gap-1.5 rounded-lg"
      >
        <Pencil className="size-3.5" />
        Mark Completed
      </Button>
    );
  }

  if (booking.status === "completed") {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
        <CheckCircle2 className="size-3.5" />
        Done
      </span>
    );
  }

  return <span className="text-xs text-muted-foreground">—</span>;
}


