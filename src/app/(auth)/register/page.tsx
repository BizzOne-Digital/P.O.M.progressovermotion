import type { Metadata } from "next";
import Link from "next/link";
import { ActionForm } from "@/components/account/ActionForm";
import { registerAction } from "../actions";
export const metadata: Metadata = { title: "Create Account", robots: { index: false } };

export default function RegisterPage() {
  return (
    <div className="container-x max-w-md py-16">
      <h1 className="font-display text-2xl uppercase">Create Account</h1>
      <div className="mt-8"><ActionForm action={registerAction} submit="Create Account" cols={2} fields={[
        { name: "firstName", label: "First name", autoComplete: "given-name" }, { name: "lastName", label: "Last name", autoComplete: "family-name", required: false },
        { name: "email", label: "Email", type: "email", autoComplete: "email", full: true }, { name: "password", label: "Password (min 10 characters)", type: "password", autoComplete: "new-password", full: true }]} /></div>
      <p className="mt-6 text-[15px]">Already have an account? <Link href="/login" className="underline">Log in</Link></p>
    </div>
  );
}
