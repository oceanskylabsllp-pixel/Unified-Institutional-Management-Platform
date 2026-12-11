import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { hashToken } from "@/lib/security";

export const SESSION_COOKIE = "os_session";
export const SESSION_TTL_SECONDS = 60 * 60 * 8;

export async function getCurrentUser() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const session = await prisma.session.findFirst({
    where: { tokenHash: hashToken(token), revokedAt: null, expiresAt: { gt: new Date() } },
    include: {
      user: {
        include: {
          roleLinks: {
            include: {
              role: {
                include: { permissions: { include: { permission: true } } }
              }
            }
          }
        }
      }
    }
  });

  if (!session || session.user.status !== "ACTIVE") return null;

  const permissions = [...new Set(session.user.roleLinks.flatMap(link =>
    link.role.permissions.map(item => item.permission.key)
  ))];

  return {
    id: session.user.id,
    institutionId: session.user.institutionId,
    email: session.user.email,
    displayName: session.user.displayName,
    roles: session.user.roleLinks.map(link => link.role.name),
    permissions,
    sessionId: session.id
  };
}

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

export async function hasPermission(permission: string) {
  const user = await getCurrentUser();
  return Boolean(user?.permissions.includes(permission));
}

export async function requirePermission(permission: string) {
  const user = await requireUser();
  if (!user.permissions.includes(permission)) {
    throw new Error("FORBIDDEN");
  }
  return user;
}
