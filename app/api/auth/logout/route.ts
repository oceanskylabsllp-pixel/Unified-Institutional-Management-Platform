import { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { hashToken } from "@/lib/security";

export async function POST(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  if (token) {
    const session = await prisma.session.findFirst({
      where: { tokenHash: hashToken(token), revokedAt: null },
      select: { id: true, userId: true, user: { select: { institutionId: true } } }
    });
    if (session) {
      await prisma.$transaction([
        prisma.session.update({ where: { id: session.id }, data: { revokedAt: new Date() } }),
        prisma.auditEvent.create({
          data: {
            institutionId: session.user.institutionId,
            actorId: session.userId,
            action: "AUTH_LOGOUT",
            resourceType: "SESSION",
            resourceId: session.id,
            outcome: "SUCCESS"
          }
        })
      ]);
    }
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set(SESSION_COOKIE, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0
  });
  return response;
}
