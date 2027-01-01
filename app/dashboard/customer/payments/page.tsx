"use client";

import { useEffect, useState } from "react";
import { CreditCard, RefreshCw, TriangleAlert } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
import { useSession } from "@/lib/auth-client";
import {
  getPaymentsByCustomer,
  type Payment,
} from "@/lib/actions/bookings";
import { cn } from "@/lib/utils";
import { DATE_LOCALE, translateMessage } from "@/lib/i18n";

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

export default function CustomerPaymentsPage() {
  const { data: session, isPending } = useSession();
  const customerEmail = session?.user?.email || "";

  const [payments, setPayments] = useState<Payment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (isPending) return;

    let cancelled = false;

    async function loadPayments() {
      // Wait one microtask so state updates happen after the effect body.
      await Promise.resolve();

      if (cancelled) return;

      if (!customerEmail) {
        setPayments([]);
        setError(null);
        setIsLoading(false);
        return;
      }

      try {
        const data = await getPaymentsByCustomer();

        if (!cancelled) {
          setPayments(data);
          setError(null);
        }
      } catch (loadError) {
        if (!cancelled) {
          setError(
            loadError instanceof Error
              ? translateMessage(
                  loadError.message,
                  "আপনার পেমেন্টসমূহ লোড করা যায়নি।"
                )
              : "আপনার পেমেন্টসমূহ লোড করা যায়নি।"
          );
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    loadPayments();

    return () => {
      cancelled = true;
    };
  }, [customerEmail, isPending, reloadKey]);

  function handleRetry() {
    setIsLoading(true);
    setError(null);
    setReloadKey((current) => current + 1);
  }

  return (
    <div>
      <DashboardPageHeader
        eyebrow="গ্রাহক · পেমেন্টসমূহ"
        title="পেমেন্টের ইতিহাস"
        description="সম্পন্ন মেরামতের কাজের জন্য আপনার করা প্রতিটি পেমেন্ট।"
        icon={CreditCard}
      />

      <div className="mb-6 mt-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-lg font-bold tracking-tight text-foreground">
            আপনার পেমেন্টসমূহ
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            সম্পন্ন কাজের পেমেন্ট করার পর পেমেন্টের রেকর্ড এখানে দেখা যাবে।
          </p>
        </div>

        <div className="flex items-center gap-2">
          {!isLoading && !error ? (
            <Badge
              variant="outline"
              className="rounded-full border-brand-200 bg-card px-3 py-1 text-xs font-semibold text-primary"
            >
              {payments.length} টি পেমেন্ট
            </Badge>
          ) : null}

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleRetry}
            disabled={isLoading}
            className="rounded-xl border-brand-200 bg-card text-brand-700 hover:bg-brand-50 hover:text-brand-800"
          >
            <RefreshCw className={cn("size-3.5", isLoading && "animate-spin")} />
            রিফ্রেশ
          </Button>
        </div>
      </div>

      {isLoading ? (
        <PaymentsSkeleton />
      ) : error ? (
        <ErrorState message={error} onRetry={handleRetry} />
      ) : payments.length === 0 ? (
        <PaymentsEmptyState />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-brand-100 bg-card shadow-sm">
          <div className="overflow-x-auto">
            <Table className="min-w-[720px]">
              <TableHeader>
                <TableRow className="bg-brand-50/50 hover:bg-brand-50/50">
                  <TableHead className="px-4">সার্ভিস</TableHead>
                  <TableHead>টেকনিশিয়ান</TableHead>
                  <TableHead>পরিমাণ</TableHead>
                  <TableHead>ট্রানজেকশন আইডি</TableHead>
                  <TableHead>পেমেন্টের তারিখ</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {payments.map((payment) => (
                  <TableRow key={payment._id}>
                    <TableCell className="px-4">
                      <p className="max-w-56 truncate text-sm font-semibold text-foreground">
                        {payment.serviceTitle}
                      </p>
                      <span className="mt-1 inline-flex">
                        <Badge
                          variant="outline"
                          className="border-emerald-200 bg-emerald-50 text-emerald-700"
                        >
                          পরিশোধিত
                        </Badge>
                      </span>
                    </TableCell>
                    <TableCell className="text-sm text-foreground">
                      {payment.technicianName || "—"}
                    </TableCell>
                    <TableCell className="text-sm font-bold text-primary">
                      {formatMoney(payment.amount)}
                    </TableCell>
                    <TableCell>
                      <span
                        className="block max-w-52 truncate font-mono text-xs text-muted-foreground"
                        title={payment.transactionId}
                      >
                        {payment.transactionId || "—"}
                      </span>
                    </TableCell>
                    <TableCell className="text-sm text-foreground">
                      {formatDate(payment.paidAt)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      )}
    </div>
  );
}

function PaymentsSkeleton() {
  return (
    <div className="space-y-3">
      {Array.from({ length: 3 }).map((_, index) => (
        <div
          key={index}
          className="flex items-center gap-3 rounded-2xl border border-brand-100 bg-card p-4 shadow-sm"
        >
          <Skeleton className="size-10 shrink-0 rounded-xl" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-3 w-1/4" />
          </div>
          <Skeleton className="h-8 w-20 rounded-lg" />
        </div>
      ))}
    </div>
  );
}

function PaymentsEmptyState() {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-brand-200 bg-card px-6 py-14 text-center shadow-sm">
      <span className="flex size-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-500">
        <CreditCard className="size-6" />
      </span>
      <h2 className="mt-4 text-sm font-semibold text-foreground">
        এখনো কোনো পেমেন্ট নেই
      </h2>
      <p className="mt-1 max-w-md text-sm leading-relaxed text-muted-foreground">
        সম্পন্ন মেরামতের কাজের পেমেন্ট করার পর তার পেমেন্টের রেকর্ড এখানে দেখা
        যাবে।
      </p>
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
        আপনার পেমেন্টসমূহ লোড করা যায়নি
      </h2>
      <p className="mt-1 max-w-md text-sm leading-relaxed text-muted-foreground">
        {message}
      </p>
      <Button
        type="button"
        variant="outline"
        onClick={onRetry}
        className="mt-5 rounded-xl border-brand-200 text-brand-700 hover:bg-brand-50 hover:text-brand-800"
      >
        <RefreshCw className="size-4" />
        আবার চেষ্টা করুন
      </Button>
    </div>
  );
}
