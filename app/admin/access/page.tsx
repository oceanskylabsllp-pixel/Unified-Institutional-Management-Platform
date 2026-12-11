import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import AccessManagement from "./access-management";

export default async function AccessPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (!user.permissions.includes("roles.manage") && !user.permissions.includes("users.manage")) redirect("/");
  return <main className="settings-page">
    <div className="eyebrow">Administration / Security</div>
    <h1 className="page-title">Users, roles & permissions</h1>
    <p className="sub">Manage institutional access. Grant only the permissions required for each responsibility.</p>
    <AccessManagement canManageRoles={user.permissions.includes("roles.manage")} canManageUsers={user.permissions.includes("users.manage")} />
  </main>;
}
