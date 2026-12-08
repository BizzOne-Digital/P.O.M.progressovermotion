import type { Metadata } from "next";
import { ActionForm } from "@/components/account/ActionForm";
import { forgotPasswordAction } from "../actions";
export const metadata: Metadata = { title: "Forgot Password", robots: { index: false } };

export default function ForgotPage() {
  return (
    <div className="container-x max-w-md py-16">
      <h1 className="font-display text-2xl uppercase">Reset Password</h1>
      <p className="mt-3 text-[15px] text-muted">Enter your email and we&apos;ll send you a reset link.</p>
      <div className="mt-8"><ActionForm action={forgotPasswordAction} submit="Send Reset Link" fields={[{ name: "email", label: "Email", type: "email", autoComplete: "email" }]} /></div>
    </div>
  );
}
