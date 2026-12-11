import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const roleSchema = z.object({
  operation: z.literal("create-role"),
  name: z.string().trim().regex(/^[A-Z][A-Z0-9_]{2,49}$/),
  description: z.string().trim().max(240).nullable().optional()
});
const permissionsSchema = z.object({
  operation: z.literal("set-role-permissions"),
  roleId: z.string().min(1),
  permissionKeys: z.array(z.string().min(1)).max(150)
});
const userRolesSchema = z.object({
  operation: z.literal("set-user-roles"),
  userId: z.string().min(1),
  roleIds: z.array(z.string().min(1)).max(30)
});

async function authorised() {
  const user = await getCurrentUser();
  if (!user) return { response: NextResponse.json({ error: "Unauthenticated" }, { status: 401 }) };
  if (!user.permissions.includes("roles.manage") && !user.permissions.includes("users.manage")) {
    return { response: NextResponse.json({ error: "Forbidden" }, { status: 403 }) };
  }
  return { user };
}

export async function GET() {
  const access = await authorised();
  if ("response" in access) return access.response;
  const [roles, users, permissions] = await Promise.all([
    prisma.role.findMany({
      orderBy: { name: "asc" },
      include: { permissions: { include: { permission: { select: { key: true, description: true } } } } }
    }),
    prisma.user.findMany({
      where: { institutionId: access.user!.institutionId },
      orderBy: { displayName: "asc" },
      select: { id: true, email: true, displayName: true, status: true, roleLinks: { select: { roleId: true, role: { select: { name: true } } } } }
    }),
    prisma.permission.findMany({ orderBy: { key: "asc" }, select: { key: true, description: true } })
  ]);
  return NextResponse.json({
    roles: roles.map(role => ({
      id: role.id, name: role.name, description: role.description,
      permissionKeys: role.permissions.map(link => link.permission.key)
    })),
    users: users.map(user => ({
      id: user.id, email: user.email, displayName: user.displayName, status: user.status,
      roles: user.roleLinks.map(link => ({ id: link.roleId, name: link.role.name }))
    })),
    permissions
  }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: NextRequest) {
  const access = await authorised();
  if ("response" in access) return access.response;
  if (!access.user!.permissions.includes("roles.manage")) {
    return NextResponse.json({ error: "Role management permission required." }, { status: 403 });
  }
  const parsed = roleSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid role details." }, { status: 400 });
  try {
    const role = await prisma.role.create({ data: { name: parsed.data.name, description: parsed.data.description ?? null } });
    await prisma.auditEvent.create({
      data: { institutionId: access.user!.institutionId, actorId: access.user!.id, action: "ROLE_CREATE", resourceType: "ROLE", resourceId: role.id, outcome: "SUCCESS" }
    });
    return NextResponse.json({ role: { id: role.id, name: role.name, description: role.description } }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Role name already exists or could not be created." }, { status: 409 });
  }
}

export async function PATCH(request: NextRequest) {
  const access = await authorised();
  if ("response" in access) return access.response;
  const payload = await request.json().catch(() => null);

  const permissionUpdate = permissionsSchema.safeParse(payload);
  if (permissionUpdate.success) {
    if (!access.user!.permissions.includes("roles.manage")) return NextResponse.json({ error: "Role management permission required." }, { status: 403 });
    const role = await prisma.role.findUnique({ where: { id: permissionUpdate.data.roleId } });
    if (!role) return NextResponse.json({ error: "Role not found." }, { status: 404 });
    const known = await prisma.permission.findMany({ where: { key: { in: permissionUpdate.data.permissionKeys } }, select: { id: true, key: true } });
    if (known.length !== permissionUpdate.data.permissionKeys.length) return NextResponse.json({ error: "Unknown permission key supplied." }, { status: 400 });
    const elevated = known.some(p => p.key === "security.manage" || p.key === "research.confidential.read" || p.key === "audit.read" || p.key === "reports.export");
    if (role.name === "INSTITUTION_ADMIN") {
      const requiredAdminKeys = ["institution.read", "institution.update", "users.manage", "roles.manage", "security.manage"];
      if (requiredAdminKeys.some(key => !permissionUpdate.data.permissionKeys.includes(key))) {
        return NextResponse.json({ error: "Core institution administrator permissions cannot be removed from the built-in administrator role." }, { status: 409 });
      }
    }
    if (elevated && !access.user!.permissions.includes("security.manage")) {
      return NextResponse.json({ error: "Security administrator approval is required for elevated permissions." }, { status: 403 });
    }
    await prisma.$transaction([
      prisma.rolePermission.deleteMany({ where: { roleId: role.id } }),
      prisma.rolePermission.createMany({ data: known.map(permission => ({ roleId: role.id, permissionId: permission.id })) }),
      prisma.auditEvent.create({
        data: { institutionId: access.user!.institutionId, actorId: access.user!.id, action: "ROLE_PERMISSIONS_UPDATE", resourceType: "ROLE", resourceId: role.id, outcome: "SUCCESS", metadata: { permissionCount: known.length } }
      })
    ]);
    return NextResponse.json({ ok: true });
  }

  const userUpdate = userRolesSchema.safeParse(payload);
  if (!userUpdate.success) return NextResponse.json({ error: "Invalid access update." }, { status: 400 });
  if (!access.user!.permissions.includes("users.manage")) return NextResponse.json({ error: "User management permission required." }, { status: 403 });

  const target = await prisma.user.findFirst({
    where: { id: userUpdate.data.userId, institutionId: access.user!.institutionId },
    include: { roleLinks: { include: { role: true } } }
  });
  if (!target) return NextResponse.json({ error: "User not found in this institution." }, { status: 404 });
  const roles = await prisma.role.findMany({ where: { id: { in: userUpdate.data.roleIds } } });
  if (roles.length !== userUpdate.data.roleIds.length) return NextResponse.json({ error: "One or more roles are invalid." }, { status: 400 });

  const wasAdmin = target.roleLinks.some(link => link.role.name === "INSTITUTION_ADMIN");
  const remainsAdmin = roles.some(role => role.name === "INSTITUTION_ADMIN");
  if (wasAdmin && !remainsAdmin) {
    const otherAdmins = await prisma.user.count({
      where: { institutionId: access.user!.institutionId, status: "ACTIVE", id: { not: target.id }, roleLinks: { some: { role: { name: "INSTITUTION_ADMIN" } } } }
    });
    if (otherAdmins === 0) return NextResponse.json({ error: "The last active institution administrator cannot be removed." }, { status: 409 });
  }
  if (roles.some(role => role.name === "INSTITUTION_ADMIN") && !access.user!.permissions.includes("security.manage")) {
    return NextResponse.json({ error: "Only a security administrator can grant institution administrator access." }, { status: 403 });
  }

  await prisma.$transaction([
    prisma.userRole.deleteMany({ where: { userId: target.id } }),
    prisma.userRole.createMany({ data: roles.map(role => ({ userId: target.id, roleId: role.id })) }),
    prisma.auditEvent.create({
      data: { institutionId: access.user!.institutionId, actorId: access.user!.id, action: "USER_ROLES_UPDATE", resourceType: "USER", resourceId: target.id, outcome: "SUCCESS", metadata: { roleNames: roles.map(role => role.name) } }
    })
  ]);
  return NextResponse.json({ ok: true });
}
