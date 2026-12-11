import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const permissions = [
  "institution.read", "institution.update", "users.read", "users.manage", "roles.manage",
  "admissions.read", "admissions.manage", "students.read", "students.manage",
  "academics.read", "academics.manage", "lms.read", "lms.manage",
  "examinations.read", "examinations.manage", "examinations.approve",
  "faculty.read", "faculty.manage", "research.read", "research.manage",
  "research.confidential.read", "iqac.read", "iqac.manage",
  "placements.read", "placements.manage", "finance.read", "finance.manage",
  "library.read", "library.manage", "campus.read", "campus.manage",
  "alumni.read", "alumni.manage", "reports.read", "reports.export",
  "audit.read", "security.manage"
];

const roles = [
  ["INSTITUTION_ADMIN", "Institution-wide administrator"],
  ["REGISTRAR", "Institution records and administration"],
  ["HOD", "Department-level academic administration"],
  ["FACULTY", "Teaching and assigned academic records"],
  ["ADMISSION_OFFICER", "Admission processing"],
  ["EXAM_CONTROLLER", "Examination operations and approvals"],
  ["IQAC_COORDINATOR", "Quality assurance and accreditation"],
  ["RESEARCH_COORDINATOR", "Research administration"],
  ["PLACEMENT_OFFICER", "Internships and placements"],
  ["FINANCE_OFFICER", "Fees and finance operations"],
  ["LIBRARIAN", "Library operations"],
  ["STUDENT", "Student self-service"],
  ["INTERNAL_AUDITOR", "Read-only audit access"]
] as const;

async function main() {
  const email = process.env.INITIAL_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.INITIAL_ADMIN_PASSWORD;
  if (!email || !password || password.length < 14) {
    throw new Error("Set INITIAL_ADMIN_EMAIL and a unique INITIAL_ADMIN_PASSWORD of at least 14 characters.");
  }

  const institution = await prisma.institution.upsert({
    where: { code: "PRIMARY" },
    update: {},
    create: { name: "Your Institution", code: "PRIMARY", institutionType: "Configure institution type" }
  });

  for (const [name, description] of roles) {
    await prisma.role.upsert({ where: { name }, update: {}, create: { name, description } });
  }

  const adminRole = await prisma.role.findUniqueOrThrow({ where: { name: "INSTITUTION_ADMIN" } });
  for (const key of permissions) {
    const permission = await prisma.permission.upsert({
      where: { key },
      update: {},
      create: { key, description: `Permission to ${key.replace(".", " ")}` }
    });
    await prisma.rolePermission.upsert({
      where: { roleId_permissionId: { roleId: adminRole.id, permissionId: permission.id } },
      update: {},
      create: { roleId: adminRole.id, permissionId: permission.id }
    });
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await prisma.user.upsert({
    where: { institutionId_email: { institutionId: institution.id, email } },
    update: {},
    create: { institutionId: institution.id, email, displayName: "Institution Administrator", passwordHash, status: "ACTIVE" }
  });

  await prisma.userRole.upsert({
    where: { userId_roleId: { userId: user.id, roleId: adminRole.id } },
    update: {},
    create: { userId: user.id, roleId: adminRole.id }
  });

  console.log("Initial administrator and permission catalogue provisioned. Bootstrap credentials are not reset on subsequent seed runs.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
}).finally(async () => prisma.$disconnect());
