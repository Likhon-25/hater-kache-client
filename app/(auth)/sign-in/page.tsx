"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { AuthShell } from "@/components/auth/auth-shell";
import {
  SignInForm,
  type AuthFormData,
} from "@/components/auth/sign-in-form";
import { authClient } from "@/lib/auth-client";

export default function SignInPage() {
  const router = useRouter();

  const handleSignIn = async (data: AuthFormData) => {
    const { data: signInResponse, error } = await authClient.signIn.email({
      email: data.email,
      password: data.password,
      callbackURL: "/",
    });
    console.log("signin response", signInResponse, error);

    if (error) {
      toast.error(error.message || "Invalid email or password.");
      return;
    }

    toast.success("Welcome back!");
    window.setTimeout(() => {
      router.push("/");
    }, 600);
  };

  return (
    <AuthShell>
      <SignInForm onSubmit={handleSignIn} />
    </AuthShell>
  );
}
