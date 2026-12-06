/**
 * Safety net run during the build: adds any Product columns that a skipped/failed
 * `prisma migrate deploy` would have created. Idempotent; never throws.
 */
import "dotenv/config";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "../src/generated/prisma/client";
import { toDriverConfig } from "../src/lib/db-url";

const COLUMNS: [string, string][] = [
  ["productType", "VARCHAR(40) NULL"],
  ["sizeInfo", "VARCHAR(80) NULL"],
  ["contents", "VARCHAR(500) NULL"],
  ["isCustomizable", "BOOLEAN NOT NULL DEFAULT false"],
  ["customNote", "VARCHAR(300) NULL"],
];

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) return;
  const prisma = new PrismaClient({ adapter: new PrismaMariaDb(toDriverConfig(url)) });
  try {
    const rows = await prisma.$queryRawUnsafe<{ c: string }[]>(
      "SELECT COLUMN_NAME AS c FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'Product'",
    );
    const have = new Set(rows.map((r) => String(r.c)));
    for (const [name, def] of COLUMNS) {
      if (!have.has(name)) {
        await prisma.$executeRawUnsafe(`ALTER TABLE \`Product\` ADD COLUMN \`${name}\` ${def}`);
        console.log("ensure-schema: added Product." + name);
      }
    }
  } finally {
    await prisma.$disconnect();
  }
}
main().catch((e) => console.log("ensure-schema skipped:", e?.message ?? e));
