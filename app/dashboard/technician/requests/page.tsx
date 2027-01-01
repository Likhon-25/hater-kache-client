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
import {
  BOOKING_STATUS_LABELS,
  DATE_LOCALE,
  PAYMENT_STATUS_LABELS,
  categoryLabel,
  translateMessage,
} from "@/lib/i18n";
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
    label: BOOKING_STATUS_LABELS.requested,
    className: "border-brand-200 bg-brand-50 text-brand-700",
  },
  accepted: {
    label: BOOKING_STATUS_LABELS.accepted,
    className: "border-purple-200 bg-purple-50 text-purple-700",
  },
  "in-progress": {
    label: BOOKING_STATUS_LABELS["in-progress"],
    className: "border-amber-200 bg-amber-50 text-amber-700",
  },
  completed: {
    label: BOOKING_STATUS_LABELS.completed,
    className: "border-emerald-200 bg-emerald-50 text-emerald-700",
  },
  rejected: {
    label: BOOKING_STATUS_LABELS.rejected,
    className: "border-rose-200 bg-rose-50 text-rose-700",
  },
  cancelled: {
    label: BOOKING_STATUS_LABELS.cancelled,
    className: "border-cool-200 bg-cool-100 text-cool-600",
  },
};

const paymentStyles: Record<
  PaymentStatus,
  { label: string; className: string }
> = {
  unpaid: {
    label: PAYMENT_STATUS_LABELS.unpaid,
    className: "border-rose-200 bg-rose-50 text-rose-700",
  },
  paid: {
    label: PAYMENT_STATUS_LABELS.paid,
    className: "border-emerald-200 bg-emerald-50 text-emerald-700",
  },
};

const filterTabs = [
  { id: "all", label: "সব" },
  { id: "requested", label: "অপেক্ষমাণ" },
  { id: "accepted", label: "গৃহীত" },
  { id: "in-progress", label: "কাজ চলছে" },
  { id: "completed", label: "সম্পন্ন" },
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

  return date.toLocaleDateString(DATE_LOCALE, {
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
  if (!value) return "গ্রাহক";
  return value.charAt(0).toUpperCase() + value.slice(1);
}

const successMessages: Partial<Record<BookingStatus, string>> = {
  accepted: "রিকোয়েস্ট গ্রহণ করা হয়েছে।",
  rejected: "রিকোয়েস্ট প্রত্যাখ্যান করা হয়েছে।",
  "in-progress": "কাজ শুরু করা হয়েছে।",
  completed: "কাজ সম্পন্ন হিসেবে চিহ্নিত করা হয়েছে।",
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

      toast.success(successMessages[status] || "রিকোয়েস্ট হালনাগাদ করা হয়েছে।");
    } catch (error) {
      toast.error(
        translateMessage(
          error instanceof Error ? error.message : undefined,
          "রিকোয়েস্টটি হালনাগাদ করা যায়নি।"
        )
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
      toast.error("চূড়ান্ত মূল্য অবশ্যই একটি ধনাত্মক সংখ্যা হতে হবে।");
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
        eyebrow="টেকনিশিয়ান · রিকোয়েস্টসমূহ"
        title="রিকোয়েস্টসমূহ পরিচালনা করুন"
        description="নতুন গ্রাহকের রিকোয়েস্ট গ্রহণ করুন, কাজ শুরু করুন এবং চূড়ান্ত মূল্যসহ কাজ শেষ করুন।"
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
          onClick={handleRefresh}
          disabled={isLoading}
          className="shrink-0 self-start rounded-xl border-brand-200 bg-card text-brand-700 hover:bg-brand-50 hover:text-brand-800 sm:self-auto"
        >
          <RefreshCw
            className={cn("size-3.5", isLoading && "animate-spin")}
          />
          রিফ্রেশ
        </Button>
      </div>

      <Card className="mt-5 rounded-3xl border border-brand-100 bg-card shadow-sm ring-0">
        <CardHeader className="gap-1 border-b border-brand-100 pb-4">
          <CardTitle className="text-lg">আসন্ন রিকোয়েস্ট</CardTitle>
          <CardDescription>
            {pendingCount > 0
              ? `${pendingCount}টি রিকোয়েস্ট আপনার উত্তরের অপেক্ষায় আছে।`
              : "আপনি যে রিকোয়েস্টগুলোর উত্তর দেননি সেগুলো এখানে দেখা যাবে।"}
          </CardDescription>
          <CardAction>
            <span className="rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-600">
              {isLoading ? "…" : `${visibleBookings.length}টি দেখানো হচ্ছে`}
            </span>
          </CardAction>
        </CardHeader>

        <CardContent className="px-0">
          {isLoading ? (
            <div className="space-y-3 p-4 sm:p-6">
              {Array.from({ length: 3 }).map((_, index) => (
                <div
                  key={index}
                  className="flex items-center gap-3 rounded-xl border border-brand-100 p-3"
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
              <span className="flex size-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-500">
                <Inbox className="size-6" />
              </span>
              <h2 className="mt-4 text-sm font-semibold text-foreground">
                {technicianEmail ? "এখনো কোনো রিকোয়েস্ট নেই" : "রিকোয়েস্ট দেখতে সাইন ইন করুন"}
              </h2>
              <p className="mt-1 max-w-md text-sm leading-relaxed text-muted-foreground">
                {technicianEmail
                  ? "কোনো গ্রাহক আপনার সার্ভিসের রিকোয়েস্ট করলে তা এখানে দেখা যাবে।"
                  : "গ্রাহকের রিকোয়েস্ট পরিচালনা করতে টেকনিশিয়ান হিসেবে সাইন ইন করুন।"}
              </p>
            </div>
          ) : visibleBookings.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-500">
                <Clock className="size-6" />
              </span>
              <h2 className="mt-4 text-sm font-semibold text-foreground">
                {activeTab.label} রিকোয়েস্ট নেই
              </h2>
              <p className="mt-1 max-w-md text-sm text-muted-foreground">
                আপনার বাকি রিকোয়েস্টগুলো দেখতে অন্য ফিল্টার চেষ্টা করুন।
              </p>
            </div>
          ) : (
            <>
              {/* Desktop table */}
              <div className="hidden overflow-x-auto md:block">
                <Table className="min-w-[1000px]">
                  <TableHeader>
                    <TableRow className="border-brand-100 bg-brand-50/50 hover:bg-brand-50/50">
                      <TableHead className="pl-4 sm:pl-6">সার্ভিস</TableHead>
                      <TableHead>গ্রাহক</TableHead>
                      <TableHead>ঠিকানা</TableHead>
                      <TableHead>পছন্দের তারিখ</TableHead>
                      <TableHead>সমস্যা</TableHead>
                      <TableHead>অবস্থা</TableHead>
                      <TableHead>পেমেন্ট</TableHead>
                      <TableHead className="pr-4 text-right sm:pr-6">
                        কাজ
                      </TableHead>
                    </TableRow>
                  </TableHeader>

                  <TableBody>
                    {visibleBookings.map((booking) => (
                      <TableRow
                        key={booking._id}
                        className="border-brand-100 hover:bg-brand-50/40"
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
                                {categoryLabel(booking.category)}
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
                    className="rounded-2xl border border-brand-100 p-4"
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

                    <dl className="mt-3 space-y-2 border-t border-brand-100 pt-3 text-xs">
                      <div className="flex gap-2">
                        <dt className="w-24 shrink-0 text-muted-foreground">
                          পছন্দের তারিখ
                        </dt>
                        <dd className="font-medium text-foreground">
                          {formatDate(booking.preferredDate)}
                        </dd>
                      </div>
                      <div className="flex gap-2">
                        <dt className="w-24 shrink-0 text-muted-foreground">
                          ঠিকানা
                        </dt>
                        <dd className="font-medium text-foreground">
                          {booking.address || "—"}
                        </dd>
                      </div>
                      <div className="flex gap-2">
                        <dt className="w-24 shrink-0 text-muted-foreground">
                          সমস্যা
                        </dt>
                        <dd className="text-foreground">
                          {booking.problemDescription}
                        </dd>
                      </div>
                      {booking.status === "completed" ? (
                        <div className="flex items-center gap-2">
                          <dt className="w-24 shrink-0 text-muted-foreground">
                            পেমেন্ট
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

        <CardFooter className="flex-col items-start justify-between gap-1 border-brand-100 text-xs text-muted-foreground sm:flex-row sm:items-center">
          <span>
            {isLoading ? "…" : visibleBookings.length}টি রিকোয়েস্ট দেখানো হচ্ছে
          </span>
          <span className="hidden sm:inline">
            আপনি গ্রহণ করার আগে গ্রাহকরা একটি রিকোয়েস্ট বাতিল করতে পারেন।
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
              <DialogTitle>কাজ সম্পন্ন হিসেবে চিহ্নিত করুন</DialogTitle>
              <DialogDescription>
                <span className="font-semibold text-foreground">
                  {completeTarget?.serviceTitle}
                </span>{" "}
                সার্ভিসের চূড়ান্ত মূল্য লিখুন। এটি বেস মূল্য দিয়ে আগেই পূরণ করা আছে।
              </DialogDescription>
            </DialogHeader>

            <div className="mt-4 space-y-2">
              <Label htmlFor="final-amount">চূড়ান্ত মূল্য (USD)</Label>
              <Input
                id="final-amount"
                name="finalAmount"
                type="number"
                min="0.01"
                step="0.01"
                defaultValue={completeTarget?.basePrice ?? 0}
                required
                autoFocus
                className="h-11 rounded-xl border-brand-100 bg-brand-50/30 text-sm focus-visible:border-brand-300 focus-visible:ring-brand-200"
              />
              <p className="text-xs text-muted-foreground">
                বেস মূল্য ছিল{" "}
                {formatMoney(completeTarget?.basePrice ?? 0)}।
              </p>
            </div>

            <DialogFooter className="mt-5">
              <Button
                type="button"
                variant="outline"
                onClick={() => setCompleteTarget(null)}
                disabled={isCompleting}
              >
                বাতিল
              </Button>
              <Button type="submit" disabled={isCompleting}>
                {isCompleting ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="size-4" />
                )}
                {isCompleting ? "সংরক্ষণ করা হচ্ছে..." : "কাজ সম্পন্ন করুন"}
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
          গ্রহণ করুন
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
          প্রত্যাখ্যান করুন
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
        কাজ শুরু করুন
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
        কাজ সম্পন্ন করুন
      </Button>
    );
  }

  if (booking.status === "completed") {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
        <CheckCircle2 className="size-3.5" />
        সম্পন্ন
      </span>
    );
  }

  return <span className="text-xs text-muted-foreground">—</span>;
}


