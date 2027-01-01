"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { AuthShell } from "@/components/auth/auth-shell";
import {
  SignInForm,
  type AuthFormData,
} from "@/components/auth/sign-in-form";
import { authClient } from "@/lib/auth-client";
import { translateMessage } from "@/lib/i18n";

// Only allow internal paths so the redirect param cannot send users off-site.
function getRedirectTarget() {
  if (typeof window === "undefined") return "/";

  const target = new URLSearchParams(window.location.search).get("redirect");

  if (target && target.startsWith("/") && !target.startsWith("//")) {
    return target;
  }

  return "/";
}

export default function SignInPage() {
  const router = useRouter();

  const handleSignIn = async (data: AuthFormData) => {
    const redirectTo = getRedirectTarget();

    const { data: signInResponse, error } = await authClient.signIn.email({
      email: data.email,
      password: data.password,
      callbackURL: redirectTo,
    });
    console.log("signin response", signInResponse, error);

    if (error) {
      toast.error(
        translateMessage(error.message, "ইমেইল বা পাসওয়ার্ড সঠিক নয়।")
      );
      return;
    }

    toast.success("আবারও স্বাগতম!");
    window.setTimeout(() => {
      router.push(redirectTo);
    }, 600);
  };

  return (
    <AuthShell>
      <SignInForm onSubmit={handleSignIn} />
    </AuthShell>
  );
}
