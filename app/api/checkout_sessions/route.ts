import { NextResponse } from 'next/server'
import { headers } from 'next/headers'
import { stripe } from '@/lib/stripe';

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const bookingId: string | undefined = body?.bookingId;
    const customerEmail: string | undefined = body?.customerEmail;

    if (!bookingId || !customerEmail) {
      return NextResponse.json(
        { message: "bookingId and customerEmail are required." },
        { status: 400 }
      );
    }

    // Server-side sanity check against the booking before charging anyone.
    const bookingResponse = await fetch(
      `${API_BASE_URL}/bookings?bookingId=${encodeURIComponent(bookingId)}`,
      { cache: "no-store" }
    );

    if (!bookingResponse.ok) {
      return NextResponse.json(
        { message: "Booking not found." },
        { status: 404 }
      );
    }

    const bookingPayload = await bookingResponse.json();
    const booking = Array.isArray(bookingPayload)
      ? bookingPayload[0]
      : (bookingPayload?.value ?? bookingPayload);

    if (!booking || booking._id !== bookingId) {
      return NextResponse.json(
        { message: "Booking not found." },
        { status: 404 }
      );
    }

    if (booking.customerEmail !== customerEmail) {
      return NextResponse.json(
        { message: "This booking belongs to a different customer." },
        { status: 403 }
      );
    }

    // Pay-after-service: only completed bookings can be paid.
    if (booking.status !== "completed") {
      return NextResponse.json(
        { message: "Only completed bookings can be paid." },
        { status: 409 }
      );
    }

    if (booking.paymentStatus === "paid") {
      return NextResponse.json(
        { message: "This booking has already been paid." },
        { status: 409 }
      );
    }

    const amount = Number(booking.finalAmount);

    if (!Number.isFinite(amount) || amount <= 0) {
      return NextResponse.json(
        { message: "Invalid booking amount." },
        { status: 400 }
      );
    }

    const headersList = await headers();
    const origin = headersList.get("origin") || "http://localhost:3000";

    // Create the Stripe Checkout Session in Test Mode.
    // projectName in metadata tags every session as FixMate so they can be
    // identified separately in the shared Stripe Dashboard.
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      customer_email: customerEmail,
      // Keep the charge in USD so the amount always matches the booking's
      // finalAmount (adaptive pricing would convert to a local currency).
      adaptive_pricing: { enabled: false },
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "usd",
            unit_amount: Math.round(amount * 100),
            product_data: {
              name: `FixMate · ${booking.serviceTitle || "Repair service"}`,
              description: `Booking #${bookingId} — pay after service`,
            },
          },
        },
      ],
      metadata: {
        projectName: "FixMate",
        bookingId,
        customerEmail,
      },
      success_url: `${origin}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/dashboard/customer/bookings`,
    });

    return NextResponse.json({ url: session.url, sessionId: session.id });
  } catch (err) {
    const error = err instanceof Error ? err : new Error("An unknown error occurred");
    console.error("Stripe checkout session creation failed:", error.message);

    return NextResponse.json(
      { message: error.message || "Unable to start checkout." },
      { status: 500 }
    );
  }
}
