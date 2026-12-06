import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/auth-shell";
import { SignUpForm } from "@/components/auth/sign-up-form";
import { authClient } from "@/lib/auth-client";

export const metadata: Metadata = {
  title: "Create your account — FixMate",
  description:
    "Join FixMate as a customer or technician to book trusted repair services.",
};

export default function SignUpPage() {
  const handleSignUp = async (data : AuthFormData) =>{
    const { data : {signUpResponse}, error } = await authClient.signUp.email({
    name: data.name as string ,
    email: data.email,
    password: data.password,
    callbackUrl: "/", 
    })
    console.log('signup response', signUpResponse, error);
  }
  return (
    <AuthShell>
      <SignUpForm onSubmit={handleSignUp} />
    </AuthShell>
  );
}
