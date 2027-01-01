// Bengali UI helpers shared across the client.

export const BRAND_NAME = "হাতের কাছে";

/** Default database category names shown in Bengali in the interface. */
const CATEGORY_LABELS: Record<string, string> = {
  "air conditioner": "এয়ার কন্ডিশনার",
  ac: "এসি",
  refrigerator: "রেফ্রিজারেটর",
  "washing machine": "ওয়াশিং মেশিন",
  "kitchen appliance": "রান্নাঘরের যন্ত্রপাতি",
  electrical: "বৈদ্যুতিক কাজ",
  plumbing: "প্লাম্বিং",
  computer: "কম্পিউটার",
  cleaning: "ক্লিনিং",
  tv: "টিভি",
  television: "টেলিভিশন",
  smartphone: "স্মার্টফোন",
  mobile: "মোবাইল",
  laptop: "ল্যাপটপ",
  other: "অন্যান্য",
};

export function categoryLabel(name?: string | null): string {
  if (!name) return "";
  const key = name.trim().toLowerCase();
  return CATEGORY_LABELS[key] ?? name;
}

/** Service mode values stay in English for the API; only labels are Bengali. */
const SERVICE_MODE_LABELS: Record<string, string> = {
  "home visit": "বাসায় ভিজিট",
  "shop drop-off": "দোকানে জমা",
};

export function serviceModeLabel(mode?: string | null): string {
  if (!mode) return "";
  return SERVICE_MODE_LABELS[mode.trim().toLowerCase()] ?? mode;
}

export const SERVICE_MODES = [
  { value: "Home Visit", label: "বাসায় ভিজিট" },
  { value: "Shop Drop-off", label: "দোকানে জমা" },
] as const;

export const BOOKING_STATUS_LABELS: Record<string, string> = {
  requested: "রিকোয়েস্ট পাঠানো হয়েছে",
  accepted: "গৃহীত",
  "in-progress": "কাজ চলছে",
  completed: "সম্পন্ন",
  rejected: "প্রত্যাখ্যাত",
  cancelled: "বাতিল",
};

export const PAYMENT_STATUS_LABELS: Record<string, string> = {
  unpaid: "অপরিশোধিত",
  paid: "পরিশোধিত",
};

export const APPROVAL_STATUS_LABELS: Record<string, string> = {
  pending: "অনুমোদনের অপেক্ষায়",
  approved: "অনুমোদিত",
  rejected: "প্রত্যাখ্যাত",
};

export const ROLE_LABELS: Record<string, string> = {
  customer: "গ্রাহক",
  technician: "টেকনিশিয়ান",
  admin: "অ্যাডমিন",
};

export function roleLabel(role?: string | null): string {
  if (!role) return ROLE_LABELS.customer;
  return ROLE_LABELS[role.toLowerCase()] ?? role;
}

export const DUPLICATE_BOOKING_MESSAGE =
  "এই সার্ভিসের জন্য আপনার একটি সক্রিয় রিকোয়েস্ট ইতিমধ্যেই আছে।";

export const SESSION_EXPIRED_MESSAGE =
  "আপনার সেশন শেষ হয়ে গেছে। অনুগ্রহ করে আবার সাইন ইন করুন।";

export const GENERIC_ERROR_MESSAGE =
  "কিছু একটা সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।";

export const NETWORK_ERROR_MESSAGE =
  "সার্ভারের সাথে সংযোগ করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।";

/** English server/auth messages mapped to Bengali. */
const MESSAGE_TRANSLATIONS: Record<string, string> = {
  // Shared / API helper
  "Please sign in.": "অনুগ্রহ করে সাইন ইন করুন।",
  "Invalid or expired token.": "সেশনটির মেয়াদ শেষ বা এটি অবৈধ। আবার সাইন ইন করুন।",
  "Account not found.": "অ্যাকাউন্ট পাওয়া যায়নি।",
  "No fields to update.": "আপডেট করার জন্য কোনো তথ্য দেওয়া হয়নি।",
  "Name cannot be empty.": "নাম খালি রাখা যাবে না।",
  "Invalid user id.": "ব্যবহারকারীর আইডি সঠিক নয়।",
  "Role must be customer, technician, or admin.":
    "রোল অবশ্যই গ্রাহক, টেকনিশিয়ান বা অ্যাডমিন হতে হবে।",
  "User not found.": "ব্যবহারকারী পাওয়া যায়নি।",
  "You cannot change your own role.": "আপনি নিজের রোল পরিবর্তন করতে পারবেন না।",

  // Services
  "Invalid service id.": "সার্ভিসের আইডি সঠিক নয়।",
  "Approval status must be approved, rejected, or pending.":
    "অনুমোদনের অবস্থা অনুমোদিত, প্রত্যাখ্যাত বা অপেক্ষমাণ হতে হবে।",
  "Service not found.": "সার্ভিসটি পাওয়া যায়নি।",
  "Title, category, and description are required.":
    "শিরোনাম, ক্যাটাগরি ও বিবরণ আবশ্যক।",
  "Base price must be a positive number.":
    "বেস মূল্য অবশ্যই একটি ধনাত্মক সংখ্যা হতে হবে।",
  "You can only update your own services.":
    "আপনি শুধু নিজের সার্ভিসগুলো সম্পাদনা করতে পারবেন।",
  "You can only delete your own services.":
    "আপনি শুধু নিজের সার্ভিসগুলো মুছে ফেলতে পারবেন।",
  "This service is not available for repair requests.":
    "এই সার্ভিসটির জন্য এখন রিপেয়ার রিকোয়েস্ট নেওয়া হচ্ছে না।",

  // Categories
  "Category name is required.": "ক্যাটাগরির নাম আবশ্যক।",
  "This category already exists.": "এই ক্যাটাগরিটি ইতিমধ্যেই আছে।",

  // Bookings
  "Please add your name to your profile first.":
    "আগে আপনার প্রোফাইলে নাম যোগ করুন।",
  "Phone number is required.": "ফোন নম্বর আবশ্যক।",
  "Service address is required.": "সার্ভিসের ঠিকানা আবশ্যক।",
  "Preferred date must be today or a future date.":
    "পছন্দের তারিখ আজ বা ভবিষ্যতের হতে হবে।",
  "Problem description must be at least 20 characters.":
    "সমস্যার বিবরণ কমপক্ষে ২০ অক্ষরের হতে হবে।",
  "You already have an active request for this service":
    DUPLICATE_BOOKING_MESSAGE,
  "You already have an active request for this service.":
    DUPLICATE_BOOKING_MESSAGE,
  "Invalid booking id.": "বুকিংয়ের আইডি সঠিক নয়।",
  "Booking not found.": "বুকিংটি পাওয়া যায়নি।",
  "You can only cancel your own booking.":
    "আপনি শুধু নিজের বুকিং বাতিল করতে পারবেন।",
  "Only requested bookings can be cancelled.":
    "শুধু অপেক্ষমাণ রিকোয়েস্টের বুকিং বাতিল করা যায়।",
  "Invalid status.": "অবস্থা সঠিক নয়।",
  "You can only update your own requests.":
    "আপনি শুধু নিজের রিকোয়েস্টের অবস্থা পরিবর্তন করতে পারবেন।",
  "Final amount must be a positive number.":
    "চূড়ান্ত মূল্য অবশ্যই একটি ধনাত্মক সংখ্যা হতে হবে।",
  "This booking belongs to a different customer.":
    "এই বুকিংটি অন্য একজন গ্রাহকের।",
  "Only completed bookings can be paid.":
    "শুধু সম্পন্ন হওয়া বুকিংয়ের পেমেন্ট করা যায়।",
  "This booking has already been paid.":
    "এই বুকিংয়ের পেমেন্ট ইতিমধ্যেই হয়ে গেছে।",
  "Invalid booking amount.": "বুকিংয়ের পরিমাণ সঠিক নয়।",
  "This payment does not belong to your booking.":
    "এই পেমেন্টটি আপনার বুকিংয়ের নয়।",
  "Stripe session id is required.": "Stripe সেশনের আইডি আবশ্যক।",
  "Stripe has not confirmed this payment yet.":
    "Stripe এখনো এই পেমেন্ট নিশ্চিত করেনি।",
  "This payment session is not a Hater Kache payment.":
    "এই পেমেন্ট সেশনটি হাতের কাছে-এর পেমেন্ট নয়।",
  "This payment session does not match the booking.":
    "এই পেমেন্ট সেশনটি বুকিংয়ের সাথে মিলছে না।",
  "This payment session belongs to another customer.":
    "এই পেমেন্ট সেশনটি অন্য একজন গ্রাহকের।",
  "Invalid payment amount.": "পেমেন্টের পরিমাণ সঠিক নয়।",
  "Payment amount does not match the booking total.":
    "পেমেন্টের পরিমাণ বুকিংয়ের মোট মূল্যের সাথে মিলছে না।",
  "Internal server error.": "সার্ভারে একটি সমস্যা হয়েছে।",

  // Auth (Better Auth) common messages
  "Invalid email or password": "ইমেইল বা পাসওয়ার্ড সঠিক নয়।",
  "Invalid email or password.": "ইমেইল বা পাসওয়ার্ড সঠিক নয়।",
  "User already exists": "এই ইমেইল দিয়ে ইতিমধ্যেই একটি অ্যাকাউন্ট আছে।",
  "User already exists.": "এই ইমেইল দিয়ে ইতিমধ্যেই একটি অ্যাকাউন্ট আছে।",
  "Email already in use": "এই ইমেইল ইতিমধ্যেই ব্যবহৃত হচ্ছে।",
  "Email already exists": "এই ইমেইল দিয়ে ইতিমধ্যেই একটি অ্যাকাউন্ট আছে।",
  "Invalid email": "ইমেইল ঠিকানা সঠিক নয়।",
  "Invalid email address": "ইমেইল ঠিকানা সঠিক নয়।",
  "Email not verified": "ইমেইল এখনো যাচাই করা হয়নি।",
  "Password too short": "পাসওয়ার্ড খুব ছোট।",
  "Password is too short": "পাসওয়ার্ড খুব ছোট।",
  "Too many requests": "অনেকবার চেষ্টা করা হয়েছে। কিছুক্ষণ পরে আবার চেষ্টা করুন।",
  "Too many requests. Please try again later.":
    "অনেকবার চেষ্টা করা হয়েছে। কিছুক্ষণ পরে আবার চেষ্টা করুন।",
  "Popup closed": "গুগল সাইন-ইন উইন্ডো বন্ধ হয়ে গেছে।",
};

const STATUS_WORDS: Record<string, string> = {
  requested: "রিকোয়েস্ট পাঠানো হয়েছে",
  accepted: "গৃহীত",
  "in-progress": "কাজ চলছে",
  completed: "সম্পন্ন",
  rejected: "প্রত্যাখ্যাত",
  cancelled: "বাতিল",
};

/**
 * Turns a known English API/auth message into Bengali. Unknown English
 * messages become the given Bengali fallback so English never leaks into the UI.
 */
export function translateMessage(
  message?: string | null,
  fallback: string = GENERIC_ERROR_MESSAGE
): string {
  if (!message) return fallback;

  const trimmed = message.trim();
  if (!trimmed) return fallback;

  if (MESSAGE_TRANSLATIONS[trimmed]) {
    return MESSAGE_TRANSLATIONS[trimmed];
  }

  // "Admin access is required for this action."
  const accessMatch = trimmed.match(
    /^(Admin|Technician|Customer) access is required for this action\.$/i
  );
  if (accessMatch) {
    const who = roleLabel(accessMatch[1].toLowerCase());
    return `এই কাজটি করার জন্য ${who} অনুমতি প্রয়োজন।`;
  }

  // 'A booking that is "requested" cannot move to "accepted".'
  const transitionMatch = trimmed.match(
    /^A booking that is "([^"]+)" cannot move to "([^"]+)"\.$/i
  );
  if (transitionMatch) {
    const from = STATUS_WORDS[transitionMatch[1].toLowerCase()] ?? transitionMatch[1];
    const to = STATUS_WORDS[transitionMatch[2].toLowerCase()] ?? transitionMatch[2];
    return `"${from}" অবস্থা থেকে "${to}" অবস্থায় নেওয়া যাবে না।`;
  }

  // Already localized (contains Bengali characters) — keep it.
  if (/[\u0980-\u09FF]/.test(trimmed)) {
    return trimmed;
  }

  return fallback;
}

export const DATE_LOCALE = "bn-BD";
