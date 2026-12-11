import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const email = process.env.INITIAL_ADMIN_EMAIL;
  const password = process.env.INITIAL_ADMIN_PASSWORD;
  if (!email || !password || password.length < 14) {
    throw new Error("Set INITIAL_ADMIN_EMAIL and a unique INITIAL_ADMIN_PASSWORD of at least 14 characters.");
  }

  const institution = await prisma.institution.upsert({
    where: { code: "PRIMARY" },
    update: {},
    create: { name: "Your Institution", code: "PRIMARY", institutionType: "Configure institution type" }
  });

  const adminRole = await prisma.role.upsert({
    where: { name: "INSTITUTION_ADMIN" },
    update: {},
    create: { name: "INSTITUTION_ADMIN", description: "Institution administrator. Assign least-privilege permissions before operational use." }
  });

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await prisma.user.upsert({
    where: { institutionId_email: { institutionId: institution.id, email: email.toLowerCase() } },
    update: { passwordHash, status: "ACTIVE" },
    create: { institutionId: institution.id, email: email.toLowerCase(), displayName: "Institution Administrator", passwordHash, status: "ACTIVE" }
  });

  await prisma.userRole.upsert({
    where: { userId_roleId: { userId: user.id, roleId: adminRole.id } },
    update: {},
    create: { userId: user.id, roleId: adminRole.id }
  });

  console.log("Initial institution and administrator provisioned. Remove bootstrap credentials from deployment environment.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
}).finally(async () => prisma.$disconnect());
