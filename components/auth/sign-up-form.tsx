"use client";

import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Check,
  Eye,
  EyeOff,
  Loader2,
  Sparkles,
  UserRound,
  Wrench,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { authClient, useSession } from "@/lib/auth-client";
import { translateMessage } from "@/lib/i18n";
import { GoogleButton } from "@/components/auth/google-button";
import { cn } from "@/lib/utils";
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
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

type Role = "customer" | "technician";

type SignUpValues = {
  name: string;
  email: string;
  password: string;
  role: Role;
};

export type AuthFormData = SignUpValues;

type SignUpErrors = Partial<Record<"name" | "email" | "password", string>>;

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const roleOptions: {
  value: Role;
  title: string;
  description: string;
  icon: typeof UserRound;
}[] = [
  {
    value: "customer",
    title: "গ্রাহক",
    description: "আমার মেরামত প্রয়োজন",
    icon: UserRound,
  },
  {
    value: "technician",
    title: "টেকনিশিয়ান",
    description: "আমি মেরামত সেবা দিই",
    icon: Wrench,
  },
];

function validateSignUp(values: SignUpValues): SignUpErrors {
  const errors: SignUpErrors = {};

  if (!values.name.trim()) {
    errors.name = "অনুগ্রহ করে আপনার পূর্ণ নাম লিখুন।";
  }

  if (!values.email.trim()) {
    errors.email = "অনুগ্রহ করে আপনার ইমেইল ঠিকানা লিখুন।";
  } else if (!emailPattern.test(values.email.trim())) {
    errors.email = "সঠিক ইমেইল ঠিকানা লিখুন।";
  }

  const passwordIsValid =
    values.password.length >= 6 &&
    /[A-Z]/.test(values.password) &&
    /[a-z]/.test(values.password);

  if (!values.password) {
    errors.password = "অনুগ্রহ করে একটি পাসওয়ার্ড লিখুন।";
  } else if (!passwordIsValid) {
    errors.password = "আপনার পাসওয়ার্ড নিচের সব শর্ত পূরণ করছে না।";
  }

  return errors;
}

export function SignUpForm({
  onSubmit,
}: {
  onSubmit?: (data: SignUpValues) => Promise<void> | void;
}) {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const sessionChecked = useRef(false);

  const [values, setValues] = useState<SignUpValues>({
    name: "",
    email: "",
    password: "",
    role: "customer",
  });
  const [errors, setErrors] = useState<SignUpErrors>({});
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Logged-in users should not stay on the sign-up page.
  useEffect(() => {
    if (sessionChecked.current || isPending) return;
    sessionChecked.current = true;

    if (session?.user) {
      router.replace("/");
    }
  }, [isPending, session, router]);

  const passwordChecks = {
    length: values.password.length >= 6,
    uppercase: /[A-Z]/.test(values.password),
    lowercase: /[a-z]/.test(values.password),
  };

  function updateField(field: "name" | "email" | "password", value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  function updateRole(role: Role) {
    setValues((current) => ({ ...current, role }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors = validateSignUp(values);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) return;

    setIsSubmitting(true);

    if (onSubmit) {
      try {
        await onSubmit({
          name: values.name.trim(),
          email: values.email.trim(),
          password: values.password,
          role: values.role,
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
      const { data, error } = await authClient.signUp.email({
        name: values.name.trim(),
        email: values.email.trim(),
        password: values.password,
        role: values.role,
      });

      if (error) {
        toast.error(
          translateMessage(
            error.message,
            "আপনার অ্যাকাউন্ট তৈরি করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।"
          )
        );
        setIsSubmitting(false);
        return;
      }

      console.log("Sign Up Response:", data);
      console.log("Response Token:", data?.token);

      toast.success("অ্যাকাউন্ট তৈরি হয়েছে! হাতের কাছে-এ স্বাগতম।");

      // Redirect to home until dashboard pages are created.
      window.setTimeout(() => {
        router.push("/");
      }, 700);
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
          <Sparkles className="size-3.5" />
          শুরু করুন
        </span>
        <CardTitle className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          আপনার অ্যাকাউন্ট তৈরি করুন
        </CardTitle>
        <CardDescription className="text-sm leading-relaxed">
          গ্রাহক বা টেকনিশিয়ান হিসেবে যোগ দিন — মাত্র এক মিনিট লাগে।
        </CardDescription>
      </CardHeader>

      <CardContent className="px-6 pb-6 sm:px-8 sm:pb-8">
        <GoogleButton label="Google দিয়ে সাইন আপ করুন" />

        <div className="my-5 flex items-center gap-3" aria-hidden="true">
          <span className="h-px flex-1 bg-border" />
          <span className="text-xs font-medium text-muted-foreground">
            অথবা ইমেইল দিয়ে চালিয়ে যান
          </span>
          <span className="h-px flex-1 bg-border" />
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          <div className="space-y-1.5">
            <Label htmlFor="name" className="text-sm font-medium">
              পূর্ণ নাম
            </Label>
            <Input
              id="name"
              name="name"
              autoComplete="name"
              placeholder="যেমন: রাফি আহমেদ"
              value={values.name}
              onChange={(event) => updateField("name", event.target.value)}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? "name-error" : undefined}
              disabled={isSubmitting}
              className="h-11 rounded-xl bg-background px-3"
            />
            {errors.name && (
              <p id="name-error" className="text-xs font-medium text-destructive">
                {errors.name}
              </p>
            )}
          </div>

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
                autoComplete="new-password"
                placeholder="একটি পাসওয়ার্ড তৈরি করুন"
                value={values.password}
                onChange={(event) => updateField("password", event.target.value)}
                aria-invalid={Boolean(errors.password)}
                aria-describedby="password-rules"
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

            <ul id="password-rules" className="space-y-1.5 pt-0.5">
              <PasswordRule
                met={passwordChecks.length}
                active={values.password.length > 0}
                label="কমপক্ষে ৬ অক্ষর"
              />
              <PasswordRule
                met={passwordChecks.uppercase}
                active={values.password.length > 0}
                label="অন্তত একটি বড় হাতের ইংরেজি অক্ষর"
              />
              <PasswordRule
                met={passwordChecks.lowercase}
                active={values.password.length > 0}
                label="অন্তত একটি ছোট হাতের ইংরেজি অক্ষর"
              />
            </ul>

            {errors.password && (
              <p className="text-xs font-medium text-destructive">
                {errors.password}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label>আমি কী হিসেবে যোগ দিতে চাই</Label>
            <RadioGroup
              value={values.role}
              onValueChange={(value) => updateRole(value as Role)}
              className="grid gap-3 sm:grid-cols-2"
            >
              {roleOptions.map((option) => {
                const Icon = option.icon;
                const selected = values.role === option.value;

                return (
                  <div
                    key={option.value}
                    onClick={() => updateRole(option.value)}
                    className={cn(
                      "flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition-colors",
                      selected
                        ? "border-primary bg-accent/60 shadow-sm"
                        : "border-border bg-background hover:bg-accent/30"
                    )}
                  >
                    <RadioGroupItem
                      value={option.value}
                      id={`role-${option.value}`}
                      aria-label={option.title}
                      disabled={isSubmitting}
                      className="mt-0.5"
                    />
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
                        <Icon className="size-4 text-primary" />
                        {option.title}
                      </div>
                      <p className="text-xs leading-snug text-muted-foreground">
                        {option.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </RadioGroup>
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
                অ্যাকাউন্ট তৈরি হচ্ছে...
              </>
            ) : (
              "অ্যাকাউন্ট তৈরি করুন"
            )}
          </Button>
        </form>
      </CardContent>

      <CardFooter className="justify-center border-t border-border bg-muted/40 px-6 py-4 sm:px-8">
        <p className="text-sm text-muted-foreground">
          আগে থেকেই অ্যাকাউন্ট আছে?{" "}
          <Link
            href="/sign-in"
            className="font-semibold text-primary hover:underline"
          >
            সাইন ইন করুন
          </Link>
        </p>
      </CardFooter>
    </Card>
  );
}

function PasswordRule({
  met,
  active,
  label,
}: {
  met: boolean;
  active: boolean;
  label: ReactNode;
}) {
  return (
    <li
      className={cn(
        "flex items-center gap-1.5 text-xs",
        met
          ? "text-emerald-600"
          : active
            ? "text-destructive"
            : "text-muted-foreground"
      )}
    >
      {met ? <Check className="size-3.5" /> : <X className="size-3.5" />}
      {label}
    </li>
  );
}
