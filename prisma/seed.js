/* eslint-disable no-console */
const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

async function main() {
  const email = (process.env.ADMIN_EMAIL || "").trim();
  const password = (process.env.ADMIN_PASSWORD || "").trim();

  if (!email) {
    throw new Error("Missing ADMIN_EMAIL in .env.local");
  }
  if (!password) {
    throw new Error("Missing ADMIN_PASSWORD in .env.local");
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const user = await prisma.user.upsert({
    where: { email },
    update: {
      role: "admin",
      password: passwordHash,
      name: "Admin",
    },
    create: {
      email,
      name: "Admin",
      role: "admin",
      password: passwordHash,
    },
  });

  console.log(`Admin ready: ${user.email} (role=${user.role})`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

