import { apiRequest, authFetch } from "@/lib/api";
import {
  DUPLICATE_BOOKING_MESSAGE,
  NETWORK_ERROR_MESSAGE,
  translateMessage,
} from "@/lib/i18n";

export { DUPLICATE_BOOKING_MESSAGE };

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

// The API takes the customer identity from the verified access token.
export type CreateBookingPayload = {
  serviceId: string;
  customerPhone: string;
  address: string;
  preferredDate: string;
  problemDescription: string;
};

export type CreateBookingResult =
  | { ok: true; id: string }
  | { ok: false; code: "duplicate" | "error"; message: string };

// Creates a repair request in the bookings collection.
export async function createBooking(
  payload: CreateBookingPayload
): Promise<CreateBookingResult> {
  let res: Response;

  try {
    res = await authFetch("/api/bookings", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  } catch (error) {
    return {
      ok: false,
      code: "error",
      message:
        error instanceof Error
          ? translateMessage(error.message, NETWORK_ERROR_MESSAGE)
          : NETWORK_ERROR_MESSAGE,
    };
  }

  const data = await res.json().catch(() => null);

  if (res.ok) {
    return { ok: true, id: String(data?.insertedId ?? "") };
  }

  if (res.status === 401) {
    return {
      ok: false,
      code: "error",
      message: "রিপেয়ার রিকোয়েস্ট পাঠাতে অনুগ্রহ করে গ্রাহক হিসেবে সাইন ইন করুন।",
    };
  }

  if (res.status === 409) {
    return { ok: false, code: "duplicate", message: DUPLICATE_BOOKING_MESSAGE };
  }

  return {
    ok: false,
    code: "error",
    message: translateMessage(
      data?.message,
      "আপনার রিকোয়েস্ট পাঠানো যায়নি। আবার চেষ্টা করুন।"
    ),
  };
}

// The signed-in customer's own bookings.
export function getBookingsByCustomer() {
  return apiRequest<Booking[]>("/api/bookings/my");
}

// The signed-in technician's own requests.
export function getBookingsByTechnician() {
  return apiRequest<Booking[]>("/api/bookings/technician");
}

// Every booking on the platform (admin dashboard overview), newest first.
export function getAllBookings() {
  return apiRequest<Booking[]>("/api/admin/bookings");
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
  status: BookingStatus,
  finalAmount?: number
) {
  return apiRequest<UpdateBookingStatusResult>(`/api/bookings/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status, finalAmount }),
  });
}

export function cancelBooking(id: string) {
  return apiRequest<{ acknowledged: boolean; modifiedCount: number }>(
    `/api/bookings/${id}/cancel`,
    { method: "PATCH" }
  );
}

// The signed-in customer's own payments.
export function getPaymentsByCustomer() {
  return apiRequest<Payment[]>("/api/payments/my");
}

// Payments recorded for jobs done by the signed-in technician.
export function getPaymentsByTechnician() {
  return apiRequest<Payment[]>("/api/payments/technician");
}

// Every payment on the platform (admin transactions page), newest first.
export function getAllPayments() {
  return apiRequest<Payment[]>("/api/admin/payments");
}

// Starts a Stripe Checkout session for a completed (pay-after-service) booking
// and returns the hosted payment page URL.
export async function createCheckoutSession(
  bookingId: string
): Promise<{ url: string; sessionId: string }> {
  return apiRequest<{ url: string; sessionId: string }>(
    "/api/payments/create-checkout-session",
    {
      method: "POST",
      body: JSON.stringify({ bookingId }),
    }
  );
}
