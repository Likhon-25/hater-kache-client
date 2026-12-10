import Link from "next/link";
import { headers } from "next/headers";
import { connection } from "next/server";
import { CheckCircle2, ReceiptText, XCircle } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { auth } from "@/lib/auth";
import { signAccessToken } from "@/lib/jwt";
import { stripe } from "@/lib/stripe";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000"
).replace(/\/+$/, "");

type PageProps = {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export const instant = false;

type VerificationState =
  | { kind: "success"; serviceTitle: string; amount: number; transactionId: string }
  | { kind: "unpaid" }
  | { kind: "mismatch" }
  | { kind: "error"; message: string };

function formatMoney(value: number) {
  return `$${Number(value || 0).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

type SessionUser = {
  id: string;
  email: string;
  name?: string | null;
  role?: string | null;
};

async function verifySession(
  sessionId: string,
  user: SessionUser | null
): Promise<VerificationState> {
  try {
    if (!user) {
      return {
        kind: "error",
        message: "Please sign in to record this payment.",
      };
    }

    // Verify the Checkout Session directly with Stripe (server-side).
    const session = await stripe.checkout.sessions.retrieve(sessionId, {
      expand: ["payment_intent"],
    });

    const isHaterKache = session.metadata?.projectName === "FixMate";

    // Only record the payment when Stripe confirms the money was collected
    // and the session belongs to Hater Kache.
    if (session.payment_status !== "paid" || !isHaterKache) {
      return { kind: "unpaid" };
    }

    const bookingId = session.metadata?.bookingId;
    const customerEmail =
      session.metadata?.customerEmail || session.customer_details?.email;

    if (!bookingId || !customerEmail || customerEmail !== user.email) {
      return { kind: "mismatch" };
    }

    const paymentIntent = session.payment_intent;
    const transactionId =
      typeof paymentIntent === "string"
        ? paymentIntent
        : paymentIntent?.id || "";

    const amount = Number(((session.amount_total ?? 0) / 100).toFixed(2));

    // Sign a short-lived access token for the Express API. The API verifies
    // Stripe again before recording the payment, so this cannot be forged.
    const { token } = signAccessToken({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    });

    // Record the verified payment on the Express API (idempotent:
    // duplicate submissions return duplicate: true without inserting).
    const response = await fetch(`${API_BASE_URL}/api/payments`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ bookingId, sessionId }),
    });

    const payload = await response.json().catch(() => ({}));

    if (!response.ok && !payload?.duplicate) {
      return {
        kind: "error",
        message: payload?.message || "We could not record this payment.",
      };
    }

    return {
      kind: "success",
      serviceTitle: payload?.serviceTitle || "Repair service",
      amount: Number(payload?.amount ?? amount),
      transactionId,
    };
  } catch (err) {
    const error = err instanceof Error ? err : new Error("Verification failed");
    return { kind: "error", message: error.message };
  }
}

export default async function PaymentSuccessPage({ searchParams }: PageProps) {
  // This page verifies a live Stripe session per request; opt out of
  // prerendering (the Stripe SDK reads the current time at render).
  await connection();

  const params = await searchParams;
  const sessionIdParam = params.session_id;
  const sessionId = Array.isArray(sessionIdParam)
    ? sessionIdParam[0]
    : sessionIdParam;

  if (!sessionId) {
    return (
      <ResultShell
        icon={<XCircle className="size-14 text-rose-500" />}
        title="Missing payment reference"
        description="We could not find the payment session. Please pay again from My Bookings."
        actionLabel="Back to My Bookings"
        actionHref="/dashboard/customer/bookings"
      />
    );
  }

  const state = await verifySession(
    sessionId,
    (await auth.api.getSession({ headers: await headers() }))?.user ?? null
  );

  if (state.kind === "success") {
    return (
      <ResultShell
        icon={<CheckCircle2 className="size-14 text-emerald-500" />}
        title="Payment successful"
        description={`Your payment for "${state.serviceTitle}" has been recorded. Thank you for using Hater Kache!`}
        amount={state.amount}
        transactionId={state.transactionId}
        actionLabel="View My Bookings"
        actionHref="/dashboard/customer/bookings"
      />
    );
  }

  if (state.kind === "unpaid") {
    return (
      <ResultShell
        icon={<XCircle className="size-14 text-amber-500" />}
        title="Payment not completed"
        description="Stripe has not confirmed this payment yet. If you completed checkout, wait a moment and refresh this page."
        actionLabel="Back to My Bookings"
        actionHref="/dashboard/customer/bookings"
      />
    );
  }

  if (state.kind === "mismatch") {
    return (
      <ResultShell
        icon={<XCircle className="size-14 text-rose-500" />}
        title="Unable to verify this payment"
        description="This payment session is missing booking details. Please contact support."
        actionLabel="Back to My Bookings"
        actionHref="/dashboard/customer/bookings"
      />
    );
  }

  return (
    <ResultShell
      icon={<XCircle className="size-14 text-rose-500" />}
      title="Something went wrong"
      description={state.message}
      actionLabel="Back to My Bookings"
      actionHref="/dashboard/customer/bookings"
    />
  );
}

function ResultShell({
  icon,
  title,
  description,
  amount,
  transactionId,
  actionLabel,
  actionHref,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  amount?: number;
  transactionId?: string;
  actionLabel: string;
  actionHref: string;
}) {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-lg flex-col items-center justify-center px-4 py-16 text-center">
      <div className="flex size-20 items-center justify-center rounded-full bg-muted">
        {icon}
      </div>

      <h1 className="mt-6 text-2xl font-bold tracking-tight sm:text-3xl">
        {title}
      </h1>
      <p className="mt-3 text-balance text-sm text-muted-foreground sm:text-base">
        {description}
      </p>

      {typeof amount === "number" && (
        <div className="mt-6 w-full rounded-xl border bg-card p-5 text-left shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Amount paid</span>
            <span className="text-lg font-bold text-emerald-600">
              {formatMoney(amount)}
            </span>
          </div>
          {transactionId && (
            <div className="mt-3 flex items-center justify-between gap-3 border-t pt-3">
              <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
                <ReceiptText className="size-4" />
                Transaction
              </span>
              <span className="truncate font-mono text-xs text-muted-foreground">
                {transactionId}
              </span>
            </div>
          )}
        </div>
      )}

      <Link href={actionHref} className={cn(buttonVariants(), "mt-6")}>
        {actionLabel}
      </Link>
    </div>
  );
}
