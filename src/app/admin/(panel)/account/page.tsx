import { requireAdmin } from "@/lib/auth";
import { ActionForm } from "@/components/account/ActionForm";
import { PageTitle } from "@/components/admin/ui";
import { adminChangePasswordAction } from "../../actions";
export const metadata = { title: "Account Settings" };

export default async function AdminAccount() {
  const me = await requireAdmin();
  return (
    <>
      <PageTitle title="Account Settings" sub={`${me.email} · role: ${me.role}`} />
      <div className="max-w-md bg-white p-6">
        <ActionForm action={adminChangePasswordAction} submit="Change Password" fields={[{ name: "currentPassword", label: "Current password", type: "password", autoComplete: "current-password" }, { name: "newPassword", label: "New password (min 12)", type: "password", autoComplete: "new-password" }]} />
      </div>
    </>
  );
}
