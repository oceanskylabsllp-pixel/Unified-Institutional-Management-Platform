import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { createOpaqueToken, hashToken } from "@/lib/security";
import { prisma } from "@/lib/prisma";
import { SESSION_COOKIE, SESSION_TTL_SECONDS } from "@/lib/auth";

const schema = z.object({
  email: z.string().trim().email().max(254),
  password: z.string().min(1).max(200)
});

const WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 5;

export async function POST(request: NextRequest) {
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Enter a valid email and password." }, { status: 400 });
  }

  const email = parsed.data.email.toLowerCase();
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const rateKey = hashToken(`${email}:${forwarded}`);
  const now = new Date();
  const cutoff = new Date(now.getTime() - WINDOW_MS);

  await prisma.loginRateLimit.updateMany({
    where: { key: rateKey, windowStart: { lt: cutoff } },
    data: { count: 0, windowStart: now, lockedUntil: null }
  });

  const rate = await prisma.loginRateLimit.upsert({
    where: { key: rateKey },
    create: { key: rateKey, count: 1, windowStart: now },
    update: { count: { increment: 1 } }
  });

  if (rate.lockedUntil && rate.lockedUntil > now || rate.count > MAX_ATTEMPTS) {
    if (!rate.lockedUntil) {
      await prisma.loginRateLimit.update({ where: { key: rateKey }, data: { lockedUntil: new Date(now.getTime() + WINDOW_MS) } });
    }
    return NextResponse.json({ error: "Unable to sign in. Try again later." }, { status: 429 });
  }

  const user = await prisma.user.findFirst({ where: { email }, include: { institution: true } });
  const passwordOk = user ? await bcrypt.compare(parsed.data.password, user.passwordHash) : false;

  if (!user || !passwordOk || user.status !== "ACTIVE") {
    return NextResponse.json({ error: "Unable to sign in with those credentials." }, { status: 401 });
  }

  if (user.mfaEnabled) {
    return NextResponse.json({ error: "Multi-factor authentication is required but is not yet configured. Contact your institution administrator." }, { status: 501 });
  }

  const rawToken = createOpaqueToken();
  const expiresAt = new Date(now.getTime() + SESSION_TTL_SECONDS * 1000);

  await prisma.$transaction([
    prisma.loginRateLimit.update({ where: { key: rateKey }, data: { count: 0, lockedUntil: null } }),
    prisma.session.create({ data: { userId: user.id, tokenHash: hashToken(rawToken), expiresAt } }),
    prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: now } }),
    prisma.auditEvent.create({
      data: {
        institutionId: user.institutionId,
        actorId: user.id,
        action: "AUTH_LOGIN",
        resourceType: "SESSION",
        outcome: "SUCCESS",
        ipAddress: forwarded === "unknown" ? null : forwarded,
        userAgent: request.headers.get("user-agent")
      }
    })
  ]);

  const response = NextResponse.json({ ok: true, redirectTo: "/" });
  response.cookies.set(SESSION_COOKIE, rawToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL_SECONDS
  });
  return response;
}
