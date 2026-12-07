import { redirect } from "next/navigation";
import { getAdmin } from "@/lib/auth";
import { hasDb } from "@/lib/db";
import { ActionForm } from "@/components/account/ActionForm";
import { adminLoginAction } from "../actions";
export const dynamic = "force-dynamic";

export default async function AdminLogin() {
  if (await getAdmin()) redirect("/admin/dashboard");
  return (
    <main className="grid min-h-screen place-items-center bg-deep px-4">
      <div className="w-full max-w-sm bg-ivory p-8">
        <p className="font-display text-2xl">P.O.M.</p>
        <p className="eyebrow mt-1 text-muted">Admin</p>
        {!hasDb() && <p className="mt-6 text-sm text-burgundy">MONGODB_URI is not configured. See README.</p>}
        <div className="mt-8"><ActionForm action={adminLoginAction} submit="Sign In" fields={[{ name: "email", label: "Email", type: "email", autoComplete: "username" }, { name: "password", label: "Password", type: "password", autoComplete: "current-password" }]} /></div>
      </div>
    </main>
  );
}
