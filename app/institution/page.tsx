import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import InstitutionProfileForm from "./profile-form";

export default async function InstitutionPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (!user.permissions.includes("institution.read")) redirect("/");

  const institution = await prisma.institution.findUnique({
    where: { id: user.institutionId },
    select: { name: true, code: true, institutionType: true, website: true, email: true, phone: true, timezone: true }
  });
  if (!institution) redirect("/");

  return <main className="settings-page">
    <div className="eyebrow">Administration / Configuration</div>
    <h1 className="page-title">Institution profile</h1>
    <p className="sub">Maintain the official identity and contact details for this institution.</p>
    <InstitutionProfileForm initial={institution} canEdit={user.permissions.includes("institution.update")} />
    <p className="settings-foot">Changes are recorded in the institutional audit trail.</p>
  </main>;
}
