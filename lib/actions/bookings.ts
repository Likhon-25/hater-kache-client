const BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000";

export const DUPLICATE_BOOKING_MESSAGE =
  "You already have an active request for this service";

export type BookingStatus =
  | "requested"
  | "accepted"
  | "rejected"
  | "in-progress"
  | "completed"
  | "cancelled";

export type PaymentStatus = "unpaid" | "paid";

export type Booking = {
  _id: string;
  serviceId: string;
  serviceTitle: string;
  serviceImage?: string;
  category: string;
  basePrice: number;
  technicianName: string;
  technicianEmail: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  address: string;
  preferredDate: string;
  problemDescription: string;
  status: BookingStatus;
  finalAmount: number;
  paymentStatus: PaymentStatus;
  createdAt: string;
};

export type Payment = {
  _id: string;
  bookingId: string;
  serviceTitle: string;
  customerName: string;
  customerEmail: string;
  technicianName: string;
  technicianEmail: string;
  amount: number;
  currency: string;
  transactionId: string;
  stripeSessionId: string;
  paymentStatus: "paid";
  paidAt: string;
};

export type CreateBookingPayload = {
  serviceId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  address: string;
  preferredDate: string;
  problemDescription: string;
};

export type CreateBookingResult =
  | { ok: true; id: string }
  | { ok: false; code: "duplicate" | "error"; message: string };

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  let res: Response;

  try {
    res = await fetch(`${BASE_URL}${path}`, options);
  } catch {
    throw new Error(
      "Could not reach the server. Please make sure the backend is running."
    );
  }

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    throw new Error(
      data?.message || "Something went wrong. Please try again."
    );
  }

  return data as T;
}

// Creates a repair request in the bookings collection.
export async function createBooking(
  payload: CreateBookingPayload
): Promise<CreateBookingResult> {
  let res: Response;

  try {
    res = await fetch(`${BASE_URL}/bookings`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });
  } catch {
    return {
      ok: false,
      code: "error",
      message:
        "Could not reach the server. Please make sure the backend is running.",
    };
  }

  const data = await res.json().catch(() => null);

  if (res.ok) {
    return { ok: true, id: String(data?.insertedId ?? "") };
  }

  if (res.status === 409) {
    return { ok: false, code: "duplicate", message: DUPLICATE_BOOKING_MESSAGE };
  }

  return {
    ok: false,
    code: "error",
    message: data?.message || "Could not send your request. Please try again.",
  };
}

export function getBookingsByCustomer(customerEmail: string) {
  return request<Booking[]>(
    `/bookings?customerEmail=${encodeURIComponent(customerEmail)}`,
    { cache: "no-store" }
  );
}

export function getBookingsByTechnician(technicianEmail: string) {
  return request<Booking[]>(
    `/bookings?technicianEmail=${encodeURIComponent(technicianEmail)}`,
    { cache: "no-store" }
  );
}

// Every booking on the platform (admin dashboard overview), newest first.
export function getAllBookings() {
  return request<Booking[]>(`/bookings`, { cache: "no-store" });
}

export type UpdateBookingStatusResult = {
  acknowledged: boolean;
  modifiedCount: number;
  status: BookingStatus;
  finalAmount: number;
};

// Technician accepts / rejects / starts / completes their own request.
export function updateBookingStatus(
  id: string,
  technicianEmail: string,
  status: BookingStatus,
  finalAmount?: number
) {
  return request<UpdateBookingStatusResult>(`/bookings/${id}/status`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ technicianEmail, status, finalAmount }),
  });
}

export function cancelBooking(id: string, customerEmail: string) {
  return request<{ acknowledged: boolean; modifiedCount: number }>(
    `/bookings/${id}/cancel`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ customerEmail }),
    }
  );
}

export function getPaymentsByCustomer(customerEmail: string) {
  return request<Payment[]>(
    `/payments?customerEmail=${encodeURIComponent(customerEmail)}`,
    { cache: "no-store" }
  );
}

// All payments recorded for jobs done by this technician (total earnings).
export function getPaymentsByTechnician(technicianEmail: string) {
  return request<Payment[]>(
    `/payments?technicianEmail=${encodeURIComponent(technicianEmail)}`,
    { cache: "no-store" }
  );
}

// Every payment on the platform (admin transactions page), newest first.
export function getAllPayments() {
  return request<Payment[]>(`/payments`, { cache: "no-store" });
}

// Starts a Stripe Checkout session for a completed (pay-after-service) booking
// and returns the hosted payment page URL.
export async function createCheckoutSession(
  bookingId: string,
  customerEmail: string
): Promise<{ url: string; sessionId: string }> {
  const response = await fetch("/api/checkout_sessions", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ bookingId, customerEmail }),
  });

  const payload = await response.json().catch(() => ({}));

  if (!response.ok || !payload?.url) {
    throw new Error(payload?.message || "Unable to start checkout.");
  }

  return { url: payload.url, sessionId: payload.sessionId };
}
