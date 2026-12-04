/**
 * Create or reset a Super Admin account.
 *
 *   npm run admin:create                      → uses ADMIN_INITIAL_EMAIL / ADMIN_INITIAL_PASSWORD from .env
 *   npm run admin:create -- email@x.com "Name" → password taken from ADMIN_INITIAL_PASSWORD
 *
 * The password is never printed. The account must change its password at next sign-in.
 */
import "dotenv/config";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { hash } from "@node-rs/argon2";
import { PrismaClient } from "../src/generated/prisma/client";
import { seedRoles } from "../prisma/seed-lib";
import { toDriverConfig } from "../src/lib/db-url";

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");
  const prisma = new PrismaClient({ adapter: new PrismaMariaDb(toDriverConfig(url)) });
  try {
    const email = (process.argv[2] || process.env.ADMIN_INITIAL_EMAIL || "").toLowerCase().trim();
    const name = process.argv[3] || "Store Administrator";
    const password = process.env.ADMIN_INITIAL_PASSWORD || "";
    if (!email) throw new Error("Provide an email (argument or ADMIN_INITIAL_EMAIL)");
    if (password.length < 12) throw new Error("ADMIN_INITIAL_PASSWORD must be set and at least 12 characters");
    await seedRoles(prisma);
    const role = await prisma.role.findUniqueOrThrow({ where: { key: "super_admin" } });
    const passwordHash = await hash(password, { memoryCost: 19456, timeCost: 2, parallelism: 1 });
    const forceChange = process.env.ADMIN_FORCE_PASSWORD_CHANGE !== "false"; const oldEmail = (process.env.ADMIN_OLD_EMAIL || "").toLowerCase().trim(); const old = oldEmail && oldEmail !== email ? await prisma.user.findUnique({ where: { email: oldEmail } }) : null; if (old && !(await prisma.user.findUnique({ where: { email } }))) { await prisma.user.update({ where: { id: old.id }, data: { email } }); console.log("Renamed admin " + oldEmail + " to " + email); } const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      await prisma.user.update({ where: { id: existing.id }, data: { passwordHash, roleId: role.id, isActive: true, mustChangePassword: forceChange, failedLoginCount: 0, lockedUntil: null } });
      await prisma.session.deleteMany({ where: { userId: existing.id } });
      console.log(`✔ Reset ${email} as Super Admin (must change password at next sign-in).`);
    } else {
      await prisma.user.create({ data: { email, name, passwordHash, roleId: role.id, emailVerifiedAt: new Date(), mustChangePassword: forceChange } });
      console.log(`✔ Created Super Admin ${email} (must change password at first sign-in).`);
    }
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((e) => {
  console.error("✖", e instanceof Error ? e.message : e);
  process.exit(1);
});
