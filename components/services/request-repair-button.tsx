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
import { cn } from "@/lib/utils";

const fieldClass =
  "h-11 rounded-xl border-orange-100 bg-orange-50/30 text-sm focus-visible:border-orange-300 focus-visible:ring-orange-200";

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
    errors.phone = "Please enter your phone number.";
  } else if (phone.replace(/\D/g, "").length < 6) {
    errors.phone = "Enter a valid phone number.";
  }

  if (!values.address.trim()) {
    errors.address = "Please enter the service address.";
  }

  if (!values.preferredDate) {
    errors.preferredDate = "Please choose a preferred date.";
  } else if (values.preferredDate < earliestDate) {
    errors.preferredDate = "Preferred date must be today or later.";
  }

  const problem = values.problemDescription.trim();
  if (!problem) {
    errors.problemDescription = "Please describe the problem.";
  } else if (problem.length < 20) {
    errors.problemDescription = "Please write at least 20 characters.";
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
        customerName,
        customerEmail,
        customerPhone: values.phone.trim(),
        address: values.address.trim(),
        preferredDate: values.preferredDate,
        problemDescription: values.problemDescription.trim(),
      });

      if (!result.ok) {
        toast.error(
          result.code === "duplicate"
            ? DUPLICATE_BOOKING_MESSAGE
            : result.message
        );
        return;
      }

      setSubmitted(true);
      toast.success("Repair request sent successfully!", {
        action: {
          label: "My Bookings",
          onClick: () => router.push("/dashboard/customer/bookings"),
        },
      });
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not send your request. Please try again."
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
        Request Repair
      </Button>

      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent className="max-w-xl">
          {submitted ? (
            <div className="flex flex-col items-center py-4 text-center">
              <span className="flex size-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
                <CheckCircle2 className="size-7" />
              </span>
              <DialogTitle className="mt-4 text-lg">
                Request sent successfully
              </DialogTitle>
              <DialogDescription className="mt-1.5 max-w-sm">
                Your repair request for {serviceTitle} has been sent to{" "}
                {technicianName}. You can track its status in My Bookings.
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
                  Go to My Bookings
                </Link>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setOpen(false)}
                  className="h-11 rounded-xl border-orange-200 text-orange-700 hover:bg-orange-50 hover:text-orange-800"
                >
                  Close
                </Button>
              </div>
            </div>
          ) : (
            <>
              <DialogHeader>
                <DialogTitle>Request a repair</DialogTitle>
                <DialogDescription>
                  Send a request for {serviceTitle}. The technician will review
                  it and get back to you.
                </DialogDescription>
              </DialogHeader>

              <form
                onSubmit={handleSubmit}
                noValidate
                className="grid gap-4 sm:grid-cols-2"
              >
                <div className="space-y-2">
                  <Label htmlFor="request-name">Name</Label>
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
                  <Label htmlFor="request-email">Email</Label>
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
                  <Label htmlFor="request-phone">Phone</Label>
                  <Input
                    id="request-phone"
                    name="phone"
                    type="tel"
                    placeholder="e.g. 01712345678"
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
                  <Label htmlFor="request-date">Preferred date</Label>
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
                  <Label htmlFor="request-address">Address</Label>
                  <Input
                    id="request-address"
                    name="address"
                    placeholder="House, road, area, city"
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
                  <Label htmlFor="request-problem">Problem description</Label>
                  <Textarea
                    id="request-problem"
                    name="problemDescription"
                    placeholder="Describe what is wrong with your device..."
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
                    className="min-h-28 rounded-xl border-orange-100 bg-orange-50/30 focus-visible:border-orange-300 focus-visible:ring-orange-200"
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
                      {problemLength}/20 characters minimum
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2 text-xs text-muted-foreground sm:col-span-2">
                  <CalendarDays className="size-3.5 shrink-0 text-primary" />
                  Preferred date must be today or a future date.
                </div>

                <DialogFooter className="sm:col-span-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setOpen(false)}
                    disabled={isSubmitting}
                    className="border-orange-200 text-orange-700 hover:bg-orange-50 hover:text-orange-800"
                  >
                    Cancel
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
                    {isSubmitting ? "Sending..." : "Send request"}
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
