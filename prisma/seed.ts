import { PrismaClient, UserRole } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  await prisma.user.upsert({
    where: { email: "user1@example.com" },
    update: {},
    create: { email: "user1@example.com", fullName: "Demo Shopper", role: UserRole.USER },
  });
  await prisma.user.upsert({
    where: { email: "admin@clearsource.local" },
    update: {},
    create: { email: "admin@clearsource.local", fullName: "Demo Reviewer", role: UserRole.ADMIN },
  });
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
