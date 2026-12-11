import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const profileSchema = z.object({
  name: z.string().trim().min(2).max(180),
  institutionType: z.string().trim().max(100).nullable(),
  website: z.union([z.string().url().max(200), z.literal("")]).nullable(),
  email: z.union([z.string().email().max(254), z.literal("")]).nullable(),
  phone: z.string().trim().max(40).nullable(),
  timezone: z.string().trim().min(1).max(80)
});

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });
  if (!user.permissions.includes("institution.read")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const institution = await prisma.institution.findUnique({
    where: { id: user.institutionId },
    select: { id: true, name: true, code: true, institutionType: true, website: true, email: true, phone: true, timezone: true }
  });
  return NextResponse.json({ institution }, { headers: { "Cache-Control": "no-store" } });
}

export async function PATCH(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });
  if (!user.permissions.includes("institution.update")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const parsed = profileSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Check the institution details and try again." }, { status: 400 });
  }

  const values = parsed.data;
  const institution = await prisma.institution.update({
    where: { id: user.institutionId },
    data: {
      name: values.name,
      institutionType: values.institutionType || null,
      website: values.website || null,
      email: values.email || null,
      phone: values.phone || null,
      timezone: values.timezone
    },
    select: { id: true, name: true, code: true, institutionType: true, website: true, email: true, phone: true, timezone: true }
  });

  await prisma.auditEvent.create({
    data: {
      institutionId: user.institutionId,
      actorId: user.id,
      action: "INSTITUTION_PROFILE_UPDATE",
      resourceType: "INSTITUTION",
      resourceId: institution.id,
      outcome: "SUCCESS"
    }
  });

  return NextResponse.json({ institution });
}
