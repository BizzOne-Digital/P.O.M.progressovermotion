import type { Metadata } from "next";
import Link from "next/link";
import { ActionForm } from "@/components/account/ActionForm";
import { loginAction } from "../actions";
export const metadata: Metadata = { title: "Log In", robots: { index: false } };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  return (
    <div className="container-x max-w-md py-16">
      <h1 className="font-display text-2xl uppercase">Log In</h1>
      <div className="mt-8"><ActionForm action={loginAction} submit="Log In" hidden={{ next: next ?? "/account" }} fields={[{ name: "email", label: "Email", type: "email", autoComplete: "email" }, { name: "password", label: "Password", type: "password", autoComplete: "current-password" }]} /></div>
      <div className="mt-6 flex justify-between text-[15px]"><Link href="/forgot-password" className="underline">Forgot password?</Link><Link href="/register" className="underline">Create account</Link></div>
    </div>
  );
}
