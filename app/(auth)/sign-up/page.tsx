"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { AuthShell } from "@/components/auth/auth-shell";
import {
  SignUpForm,
  type AuthFormData,
} from "@/components/auth/sign-up-form";
import { authClient } from "@/lib/auth-client";
import { translateMessage } from "@/lib/i18n";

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
        translateMessage(
          error.message,
          "আপনার অ্যাকাউন্ট তৈরি করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।"
        )
      );
      return;
    }

    toast.success("অ্যাকাউন্ট তৈরি হয়েছে! হাতের কাছে-এ স্বাগতম।");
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
