import { requireAdmin } from "@/lib/auth";
import { Sidebar } from "@/components/admin/Sidebar";
import { adminLogoutAction } from "../actions";
export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  return (
    <>
      <Sidebar email={admin.email} logout={adminLogoutAction} />
      <main className="p-4 md:p-8 lg:ml-60">{children}</main>
    </>
  );
}
