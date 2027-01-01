"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Loader2, LogIn } from "lucide-react";
import { toast } from "sonner";

import { authClient, useSession } from "@/lib/auth-client";
import { BRAND_NAME, translateMessage } from "@/lib/i18n";
import { GoogleButton } from "@/components/auth/google-button";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type SignInValues = {
  email: string;
  password: string;
};

export type AuthFormData = SignInValues;

type SignInErrors = Partial<Record<keyof SignInValues, string>>;

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateSignIn(values: SignInValues): SignInErrors {
  const errors: SignInErrors = {};

  if (!values.email.trim()) {
    errors.email = "অনুগ্রহ করে আপনার ইমেইল ঠিকানা লিখুন।";
  } else if (!emailPattern.test(values.email.trim())) {
    errors.email = "সঠিক ইমেইল ঠিকানা লিখুন।";
  }

  if (!values.password) {
    errors.password = "অনুগ্রহ করে আপনার পাসওয়ার্ড লিখুন।";
  }

  return errors;
}

export function SignInForm({
  onSubmit,
}: {
  onSubmit?: (data: SignInValues) => Promise<void> | void;
}) {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const sessionChecked = useRef(false);

  const [values, setValues] = useState<SignInValues>({
    email: "",
    password: "",
  });
  const [errors, setErrors] = useState<SignInErrors>({});
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Logged-in users should not stay on the sign-in page.
  useEffect(() => {
    if (sessionChecked.current || isPending) return;
    sessionChecked.current = true;

    if (session?.user) {
      const target = new URLSearchParams(window.location.search).get(
        "redirect"
      );
      const safeTarget =
        target && target.startsWith("/") && !target.startsWith("//")
          ? target
          : "/";

      router.replace(safeTarget);
    }
  }, [isPending, session, router]);

  function updateField(field: keyof SignInValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors = validateSignIn(values);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) return;

    setIsSubmitting(true);

    if (onSubmit) {
      try {
        await onSubmit({
          email: values.email.trim(),
          password: values.password,
        });
      } catch (error) {
        toast.error(
          translateMessage(
            error instanceof Error ? error.message : undefined,
            "কিছু একটা সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।"
          )
        );
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    try {
      const { data, error } = await authClient.signIn.email({
        email: values.email.trim(),
        password: values.password,
      });

      if (error) {
        toast.error(
          translateMessage(error.message, "ইমেইল বা পাসওয়ার্ড সঠিক নয়।")
        );
        setIsSubmitting(false);
        return;
      }

      console.log("Sign In Response:", data);
      toast.success("আবারও স্বাগতম!");

      window.setTimeout(() => {
        router.push("/");
      }, 600);
    } catch (error) {
      toast.error(
        translateMessage(
          error instanceof Error ? error.message : undefined,
          "কিছু একটা সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।"
        )
      );
      setIsSubmitting(false);
    }
  }

  return (
    <Card className="gap-0 overflow-hidden rounded-[1.75rem] border border-border bg-card py-0 shadow-2xl shadow-primary/10 ring-0">
      <CardHeader className="gap-2 px-6 pb-5 pt-7 sm:px-8 sm:pt-8">
        <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-accent px-2.5 py-1 text-xs font-semibold text-primary">
          <LogIn className="size-3.5" />
          আবারও স্বাগতম!
        </span>
        <CardTitle className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          {BRAND_NAME}-এ সাইন ইন করুন
        </CardTitle>
        <CardDescription className="text-sm leading-relaxed">
          আপনার মেরামত, বুকিং ও পেমেন্ট এক জায়গায় পরিচালনা করুন।
        </CardDescription>
      </CardHeader>

      <CardContent className="px-6 pb-6 sm:px-8 sm:pb-8">
        <GoogleButton label="Google দিয়ে চালিয়ে যান" />

        <div className="my-5 flex items-center gap-3" aria-hidden="true">
          <span className="h-px flex-1 bg-border" />
          <span className="text-xs font-medium text-muted-foreground">
            অথবা ইমেইল দিয়ে চালিয়ে যান
          </span>
          <span className="h-px flex-1 bg-border" />
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          <div className="space-y-1.5">
            <Label htmlFor="email" className="text-sm font-medium">
              ইমেইল ঠিকানা
            </Label>
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={values.email}
              onChange={(event) => updateField("email", event.target.value)}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? "email-error" : undefined}
              disabled={isSubmitting}
              className="h-11 rounded-xl bg-background px-3"
            />
            {errors.email && (
              <p id="email-error" className="text-xs font-medium text-destructive">
                {errors.email}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="password" className="text-sm font-medium">
              পাসওয়ার্ড
            </Label>
            <div className="relative">
              <Input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="আপনার পাসওয়ার্ড লিখুন"
                value={values.password}
                onChange={(event) => updateField("password", event.target.value)}
                aria-invalid={Boolean(errors.password)}
                aria-describedby={
                  errors.password ? "password-error" : undefined
                }
                disabled={isSubmitting}
                className="h-11 rounded-xl bg-background px-3 pr-11"
              />
              <button
                type="button"
                onClick={() => setShowPassword((current) => !current)}
                className="absolute right-1.5 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                aria-label={showPassword ? "পাসওয়ার্ড লুকান" : "পাসওয়ার্ড দেখান"}
              >
                {showPassword ? (
                  <EyeOff className="size-4" />
                ) : (
                  <Eye className="size-4" />
                )}
              </button>
            </div>
            {errors.password && (
              <p
                id="password-error"
                className="text-xs font-medium text-destructive"
              >
                {errors.password}
              </p>
            )}
          </div>

          <Button
            type="submit"
            size="lg"
            disabled={isSubmitting}
            className="h-11 w-full rounded-xl text-sm font-semibold"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                সাইন ইন হচ্ছে...
              </>
            ) : (
              "সাইন ইন করুন"
            )}
          </Button>
        </form>
      </CardContent>

      <CardFooter className="justify-center border-t border-border bg-muted/40 px-6 py-4 sm:px-8">
        <p className="text-sm text-muted-foreground">
          {BRAND_NAME}-এ নতুন?{" "}
          <Link
            href="/sign-up"
            className="font-semibold text-primary hover:underline"
          >
            অ্যাকাউন্ট তৈরি করুন
          </Link>
        </p>
      </CardFooter>
    </Card>
  );
}
