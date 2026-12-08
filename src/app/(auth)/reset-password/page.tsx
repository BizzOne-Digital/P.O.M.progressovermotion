import type { Metadata } from "next";
import Link from "next/link";
import { ActionForm } from "@/components/account/ActionForm";
import { resetPasswordAction } from "../actions";
export const metadata: Metadata = { title: "Choose a New Password", robots: { index: false } };

export default async function ResetPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token = "" } = await searchParams;
  return (
    <div className="container-x max-w-md py-16">
      <h1 className="font-display text-2xl uppercase">New Password</h1>
      <div className="mt-8"><ActionForm action={resetPasswordAction} submit="Update Password" hidden={{ token }} fields={[{ name: "password", label: "New password (min 10 characters)", type: "password", autoComplete: "new-password" }]} /></div>
      <p className="mt-6 text-[15px]"><Link href="/login" className="underline">Back to log in</Link></p>
    </div>
  );
}
