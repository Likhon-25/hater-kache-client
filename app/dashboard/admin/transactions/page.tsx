"use client";

import { useEffect, useState } from "react";
import {
  CircleDollarSign,
  CreditCard,
  Inbox,
  Loader2,
  ReceiptText,
  RefreshCw,
  TrendingUp,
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
import { getAllPayments, type Payment } from "@/lib/actions/bookings";
import { cn } from "@/lib/utils";

function formatMoney(value: number) {
  const amount = Number(value || 0);

  return `$${amount.toLocaleString("en-US", {
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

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

export default function AdminTransactionsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function loadPayments() {
      // Wait one microtask so state updates happen after the effect body.
      await Promise.resolve();

      if (cancelled) return;

      try {
        const data = await getAllPayments();
        if (!cancelled) {
          setPayments(data);
          setHasError(false);
        }
      } catch (error) {
        if (!cancelled) {
          setHasError(true);
          toast.error(
            error instanceof Error
              ? error.message
              : "Could not load transactions."
          );
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    loadPayments();

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  function handleRetry() {
    setIsLoading(true);
    setHasError(false);
    setReloadKey((current) => current + 1);
  }

  const totalRevenue = payments.reduce(
    (sum, payment) => sum + Number(payment.amount || 0),
    0
  );
  const averageJob = payments.length ? totalRevenue / payments.length : 0;

  const statCards = [
    {
      label: "Total revenue",
      value: formatMoney(totalRevenue),
      icon: CircleDollarSign,
      featured: true,
    },
    {
      label: "Payments",
      value: String(payments.length),
      icon: CreditCard,
      featured: false,
    },
    {
      label: "Average job",
      value: formatMoney(averageJob),
      icon: TrendingUp,
      featured: false,
    },
  ];

  return (
    <div>
      <DashboardPageHeader
        eyebrow="Admin · Transactions"
        title="Transactions"
        description="Every payment received on Hater Kache. This is a read-only record of money collected from customers."
        icon={ReceiptText}
      />

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {statCards.map((stat) =>
          stat.featured ? (
            <div
              key={stat.label}
              className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-orange-600 via-orange-500 to-amber-500 p-5 text-white shadow-sm shadow-orange-200/60 sm:p-6"
            >
              <div
                aria-hidden
                className="pointer-events-none absolute -right-8 -top-10 size-32 rounded-full bg-white/15 blur-2xl"
              />
              <div
                aria-hidden
                className="pointer-events-none absolute -bottom-12 left-6 size-28 rounded-full bg-amber-200/20 blur-2xl"
              />

              <div className="relative flex items-center gap-2">
                <span className="flex size-8 items-center justify-center rounded-lg bg-white/20">
                  <stat.icon className="size-4" />
                </span>
                <p className="text-xs font-semibold uppercase tracking-wide text-white/80">
                  {stat.label}
                </p>
              </div>
              <p className="relative mt-3 text-3xl font-bold tracking-tight">
                {isLoading ? "…" : stat.value}
              </p>
            </div>
          ) : (
            <div
              key={stat.label}
              className="rounded-2xl border border-orange-100 bg-card p-5 shadow-sm sm:p-6"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="flex size-10 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
                  <stat.icon className="size-5" />
                </span>
                <p className="text-2xl font-bold tracking-tight text-foreground">
                  {isLoading ? "…" : stat.value}
                </p>
              </div>
              <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                {stat.label}
              </p>
            </div>
          )
        )}
      </div>

      <div className="mt-6 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold tracking-tight text-foreground sm:text-base">
            Payment history
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Newest payments first.
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleRetry}
          disabled={isLoading}
          className="shrink-0 rounded-xl border-orange-200 bg-card text-orange-700 hover:bg-orange-50 hover:text-orange-800"
        >
          <RefreshCw className={cn("size-3.5", isLoading && "animate-spin")} />
          Refresh
        </Button>
      </div>

      <div className="mt-4 overflow-hidden rounded-2xl border border-orange-100 bg-card shadow-sm">
        <Table className="min-w-[980px]">
          <TableHeader>
            <TableRow className="border-orange-100 bg-orange-50/50 hover:bg-orange-50/50">
              <TableHead className="pl-5 sm:pl-6">Customer</TableHead>
              <TableHead>Technician</TableHead>
              <TableHead>Service</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Transaction ID</TableHead>
              <TableHead className="pr-5 sm:pr-6">Date</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {isLoading ? (
              <TableRow className="border-orange-100 hover:bg-transparent">
                <TableCell colSpan={6} className="py-12 text-center">
                  <Loader2 className="mx-auto size-5 animate-spin text-orange-500" />
                  <p className="mt-2 text-xs text-muted-foreground">
                    Loading transactions...
                  </p>
                </TableCell>
              </TableRow>
            ) : hasError ? (
              <TableRow className="border-orange-100 hover:bg-transparent">
                <TableCell colSpan={6} className="py-12 text-center">
                  <p className="text-sm font-semibold text-foreground">
                    Could not load transactions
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
            ) : payments.length === 0 ? (
              <TableRow className="border-orange-100 hover:bg-transparent">
                <TableCell colSpan={6} className="py-12 text-center">
                  <span className="mx-auto flex size-11 items-center justify-center rounded-2xl bg-orange-50 text-orange-500">
                    <Inbox className="size-5" />
                  </span>
                  <p className="mt-3 text-sm font-semibold text-foreground">
                    No payments yet
                  </p>
                  <p className="mx-auto mt-1 max-w-sm text-xs leading-relaxed text-muted-foreground">
                    Payments collected from completed bookings will appear here.
                  </p>
                </TableCell>
              </TableRow>
            ) : (
              payments.map((payment) => (
                <TableRow
                  key={payment._id}
                  className="border-orange-100 hover:bg-orange-50/40"
                >
                  <TableCell className="py-3 pl-5 sm:pl-6">
                    <p
                      className="max-w-[170px] truncate text-sm font-semibold text-foreground"
                      title={payment.customerName}
                    >
                      {payment.customerName || "Unknown customer"}
                    </p>
                    <p
                      className="mt-0.5 max-w-[170px] truncate text-xs text-muted-foreground"
                      title={payment.customerEmail}
                    >
                      {payment.customerEmail || "—"}
                    </p>
                  </TableCell>

                  <TableCell>
                    <p
                      className="max-w-[160px] truncate text-sm font-medium text-foreground"
                      title={payment.technicianName}
                    >
                      {payment.technicianName || "Unknown technician"}
                    </p>
                    <p
                      className="mt-0.5 max-w-[160px] truncate text-xs text-muted-foreground"
                      title={payment.technicianEmail}
                    >
                      {payment.technicianEmail || "—"}
                    </p>
                  </TableCell>

                  <TableCell>
                    <p
                      className="max-w-[230px] truncate text-sm font-medium text-foreground"
                      title={payment.serviceTitle}
                    >
                      {payment.serviceTitle || "—"}
                    </p>
                  </TableCell>

                  <TableCell className="whitespace-nowrap text-sm font-bold text-foreground">
                    {formatMoney(payment.amount)}
                  </TableCell>

                  <TableCell>
                    <span
                      className="inline-block max-w-[170px] truncate rounded-md bg-orange-50/70 px-2 py-1 font-mono text-[11px] text-muted-foreground"
                      title={payment.transactionId || payment.stripeSessionId}
                    >
                      {payment.transactionId || payment.stripeSessionId || "—"}
                    </span>
                  </TableCell>

                  <TableCell className="whitespace-nowrap pr-5 text-sm text-muted-foreground sm:pr-6">
                    {formatDate(payment.paidAt)}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <p className="mt-4 text-xs text-muted-foreground">
        Showing {payments.length}{" "}
        {payments.length === 1 ? "transaction" : "transactions"} · Read-only
        record of payments collected through Stripe.
      </p>
    </div>
  );
}
