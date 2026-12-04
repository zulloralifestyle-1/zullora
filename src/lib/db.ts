// Note: no "server-only" import here because the proxy (non-RSC server context) also uses this module.
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient, type Prisma } from "@/generated/prisma/client";
import { toDriverConfig, toDriverUrl } from "./db-url";

export { toDriverUrl, toDriverConfig };

/**
 * Prisma client singleton (Prisma 7 + MariaDB/MySQL driver adapter — pure JS, no native engine).
 * DATABASE_URL uses the mysql:// scheme for the Prisma CLI; the mariadb driver expects mariadb://.
 */
function createClient() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");
  const adapter = new PrismaMariaDb(toDriverConfig(url));
  return new PrismaClient({ adapter });
}

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma = globalForPrisma.prisma ?? createClient();
if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;

/** Either the root client or an interactive-transaction client. */
export type Tx = Prisma.TransactionClient | PrismaClient;
