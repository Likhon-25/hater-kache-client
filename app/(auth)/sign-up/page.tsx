"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { AuthShell } from "@/components/auth/auth-shell";
import {
  SignUpForm,
  type AuthFormData,
} from "@/components/auth/sign-up-form";
import { authClient } from "@/lib/auth-client";

export default function SignUpPage() {
  const router = useRouter();

  const handleSignUp = async (data: AuthFormData) => {
    const { data: signUpResponse, error } = await authClient.signUp.email({
      name: data.name as string,
      email: data.email,
      password: data.password,
      role: data.role,
      callbackURL: "/",
    });
    console.log("signup response", signUpResponse, error);

    if (error) {
      toast.error(
        error.message || "Could not create your account. Please try again."
      );
      return;
    }

    toast.success("Account created! Welcome to Hater Kache.");
    window.setTimeout(() => {
      router.push("/");
    }, 700);
  };

  return (
    <AuthShell>
      <SignUpForm onSubmit={handleSignUp} />
    </AuthShell>
  );
}
