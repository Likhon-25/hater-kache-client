"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CalendarDays,
  CheckCircle2,
  Loader2,
  Send,
  Wrench,
} from "lucide-react";
import { toast } from "sonner";

import { Button, buttonVariants } from "@/components/ui/button";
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
import { Textarea } from "@/components/ui/textarea";
import {
  createBooking,
  DUPLICATE_BOOKING_MESSAGE,
} from "@/lib/actions/bookings";
import { translateMessage } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const fieldClass =
  "h-11 rounded-xl border-brand-100 bg-brand-50/30 text-sm focus-visible:border-brand-300 focus-visible:ring-brand-200";

type FormValues = {
  phone: string;
  address: string;
  preferredDate: string;
  problemDescription: string;
};

type FormErrors = Partial<Record<keyof FormValues, string>>;

const emptyValues: FormValues = {
  phone: "",
  address: "",
  preferredDate: "",
  problemDescription: "",
};

function toDateInputValue(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function validate(values: FormValues, earliestDate: string): FormErrors {
  const errors: FormErrors = {};

  const phone = values.phone.trim();
  if (!phone) {
    errors.phone = "ফোন নম্বর আবশ্যক।";
  } else if (phone.replace(/\D/g, "").length < 6) {
    errors.phone = "সঠিক ফোন নম্বর লিখুন।";
  }

  if (!values.address.trim()) {
    errors.address = "সার্ভিসের ঠিকানা আবশ্যক।";
  }

  if (!values.preferredDate) {
    errors.preferredDate = "পছন্দের তারিখ নির্বাচন করুন।";
  } else if (values.preferredDate < earliestDate) {
    errors.preferredDate = "পছন্দের তারিখ আজ বা ভবিষ্যতের হতে হবে।";
  }

  const problem = values.problemDescription.trim();
  if (!problem) {
    errors.problemDescription = "সমস্যার বিবরণ লিখুন।";
  } else if (problem.length < 20) {
    errors.problemDescription = "সমস্যার বিবরণ কমপক্ষে ২০ অক্ষরের হতে হবে।";
  }

  return errors;
}

export function RequestRepairButton({
  serviceId,
  serviceTitle,
  technicianName,
  customerName,
  customerEmail,
}: {
  serviceId: string;
  serviceTitle: string;
  technicianName: string;
  customerName: string;
  customerEmail: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [values, setValues] = useState<FormValues>(emptyValues);
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [minDate, setMinDate] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadMinDate() {
      // Wait one microtask so the state update happens after the effect body.
      await Promise.resolve();
      if (cancelled) return;
      setMinDate(toDateInputValue(new Date()));
    }

    loadMinDate();

    return () => {
      cancelled = true;
    };
  }, []);

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen);

    if (nextOpen) {
      if (submitted) {
        setValues(emptyValues);
      }
      setErrors({});
      setSubmitted(false);
    }
  }

  function updateField(field: keyof FormValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const earliestDate = minDate || toDateInputValue(new Date());
    const nextErrors = validate(values, earliestDate);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) return;

    setIsSubmitting(true);

    try {
      const result = await createBooking({
        serviceId,
        customerPhone: values.phone.trim(),
        address: values.address.trim(),
        preferredDate: values.preferredDate,
        problemDescription: values.problemDescription.trim(),
      });

      if (!result.ok) {
        toast.error(
          result.code === "duplicate"
            ? DUPLICATE_BOOKING_MESSAGE
            : translateMessage(
                result.message,
                "রিকোয়েস্ট পাঠানো যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।"
              )
        );
        return;
      }

      setSubmitted(true);
      toast.success("রিপেয়ার রিকোয়েস্ট সফলভাবে পাঠানো হয়েছে!", {
        action: {
          label: "আমার বুকিংসমূহ",
          onClick: () => router.push("/dashboard/customer/bookings"),
        },
      });
    } catch (error) {
      toast.error(
        translateMessage(
          error instanceof Error ? error.message : undefined,
          "আপনার রিকোয়েস্ট পাঠানো যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।"
        )
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  const problemLength = values.problemDescription.trim().length;

  return (
    <>
      <Button
        type="button"
        size="lg"
        onClick={() => handleOpenChange(true)}
        className="h-11 w-full gap-2 rounded-xl text-sm font-semibold"
      >
        <Wrench className="size-4" />
        রিপেয়ার রিকোয়েস্ট করুন
      </Button>

      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent className="max-w-xl">
          {submitted ? (
            <div className="flex flex-col items-center py-4 text-center">
              <span className="flex size-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
                <CheckCircle2 className="size-7" />
              </span>
              <DialogTitle className="mt-4 text-lg">
                রিকোয়েস্ট সফলভাবে পাঠানো হয়েছে
              </DialogTitle>
              <DialogDescription className="mt-1.5 max-w-sm">
                {serviceTitle}-এর জন্য আপনার রিপেয়ার রিকোয়েস্ট{" "}
                {technicianName}-এর কাছে পাঠানো হয়েছে। আপনি &ldquo;আমার
                বুকিংসমূহ&rdquo;-এ এর অবস্থা দেখতে পারবেন।
              </DialogDescription>

              <div className="mt-6 flex w-full flex-col gap-2 sm:flex-row sm:justify-center">
                <Link
                  href="/dashboard/customer/bookings"
                  onClick={() => setOpen(false)}
                  className={cn(
                    buttonVariants(),
                    "h-11 gap-2 rounded-xl px-5 text-sm font-semibold"
                  )}
                >
                  আমার বুকিংসমূহে যান
                </Link>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setOpen(false)}
                  className="h-11 rounded-xl border-brand-200 text-brand-700 hover:bg-brand-50 hover:text-brand-800"
                >
                  বন্ধ করুন
                </Button>
              </div>
            </div>
          ) : (
            <>
              <DialogHeader>
                <DialogTitle>রিপেয়ার রিকোয়েস্ট পাঠান</DialogTitle>
                <DialogDescription>
                  {serviceTitle}-এর জন্য একটি রিকোয়েস্ট পাঠান। টেকনিশিয়ান এটি
                  পর্যালোচনা করে আপনার সাথে যোগাযোগ করবেন।
                </DialogDescription>
              </DialogHeader>

              <form
                onSubmit={handleSubmit}
                noValidate
                className="grid gap-4 sm:grid-cols-2"
              >
                <div className="space-y-2">
                  <Label htmlFor="request-name">পূর্ণ নাম</Label>
                  <Input
                    id="request-name"
                    value={customerName}
                    readOnly
                    aria-readonly
                    className={cn(
                      fieldClass,
                      "bg-muted/50 text-muted-foreground"
                    )}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="request-email">ইমেইল</Label>
                  <Input
                    id="request-email"
                    type="email"
                    value={customerEmail}
                    readOnly
                    aria-readonly
                    className={cn(
                      fieldClass,
                      "bg-muted/50 text-muted-foreground"
                    )}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="request-phone">ফোন নম্বর</Label>
                  <Input
                    id="request-phone"
                    name="phone"
                    type="tel"
                    placeholder="যেমন: 01712345678"
                    value={values.phone}
                    onChange={(event) => updateField("phone", event.target.value)}
                    aria-invalid={Boolean(errors.phone)}
                    aria-describedby={
                      errors.phone ? "request-phone-error" : undefined
                    }
                    className={fieldClass}
                  />
                  {errors.phone ? (
                    <p
                      id="request-phone-error"
                      className="text-xs font-medium text-destructive"
                    >
                      {errors.phone}
                    </p>
                  ) : null}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="request-date">পছন্দের তারিখ</Label>
                  <Input
                    id="request-date"
                    name="preferredDate"
                    type="date"
                    min={minDate || undefined}
                    value={values.preferredDate}
                    onChange={(event) =>
                      updateField("preferredDate", event.target.value)
                    }
                    aria-invalid={Boolean(errors.preferredDate)}
                    aria-describedby={
                      errors.preferredDate ? "request-date-error" : undefined
                    }
                    className={cn(fieldClass, "pr-3")}
                  />
                  {errors.preferredDate ? (
                    <p
                      id="request-date-error"
                      className="text-xs font-medium text-destructive"
                    >
                      {errors.preferredDate}
                    </p>
                  ) : null}
                </div>

                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="request-address">সার্ভিসের ঠিকানা</Label>
                  <Input
                    id="request-address"
                    name="address"
                    placeholder="বাড়ি, রোড, এলাকা, শহর"
                    value={values.address}
                    onChange={(event) =>
                      updateField("address", event.target.value)
                    }
                    aria-invalid={Boolean(errors.address)}
                    aria-describedby={
                      errors.address ? "request-address-error" : undefined
                    }
                    className={fieldClass}
                  />
                  {errors.address ? (
                    <p
                      id="request-address-error"
                      className="text-xs font-medium text-destructive"
                    >
                      {errors.address}
                    </p>
                  ) : null}
                </div>

                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="request-problem">সমস্যার বিবরণ</Label>
                  <Textarea
                    id="request-problem"
                    name="problemDescription"
                    placeholder="আপনার ডিভাইসে কী সমস্যা হচ্ছে তা লিখুন..."
                    value={values.problemDescription}
                    onChange={(event) =>
                      updateField("problemDescription", event.target.value)
                    }
                    aria-invalid={Boolean(errors.problemDescription)}
                    aria-describedby={
                      errors.problemDescription
                        ? "request-problem-error"
                        : "request-problem-hint"
                    }
                    className="min-h-28 rounded-xl border-brand-100 bg-brand-50/30 focus-visible:border-brand-300 focus-visible:ring-brand-200"
                  />
                  {errors.problemDescription ? (
                    <p
                      id="request-problem-error"
                      className="text-xs font-medium text-destructive"
                    >
                      {errors.problemDescription}
                    </p>
                  ) : (
                    <p
                      id="request-problem-hint"
                      className={cn(
                        "text-xs",
                        problemLength >= 20
                          ? "text-emerald-600"
                          : "text-muted-foreground"
                      )}
                    >
                      ন্যূনতম ২০ অক্ষর — লেখা হয়েছে {problemLength}টি
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2 text-xs text-muted-foreground sm:col-span-2">
                  <CalendarDays className="size-3.5 shrink-0 text-primary" />
                  পছন্দের তারিখ আজ বা ভবিষ্যতের দিনের হতে হবে।
                </div>

                <DialogFooter className="sm:col-span-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setOpen(false)}
                    disabled={isSubmitting}
                    className="border-brand-200 text-brand-700 hover:bg-brand-50 hover:text-brand-800"
                  >
                    বাতিল
                  </Button>
                  <Button
                    type="submit"
                    disabled={isSubmitting}
                    className="gap-2"
                  >
                    {isSubmitting ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <Send className="size-4" />
                    )}
                    {isSubmitting ? "পাঠানো হচ্ছে..." : "রিকোয়েস্ট পাঠান"}
                  </Button>
                </DialogFooter>
              </form>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
