/**
 * Connection-URL helper shared by the app (src/lib/db.ts), the seed script, scripts/create-admin.ts
 * and the e2e DB setup. Kept free of side effects (no Prisma client is created on import).
 */

const CONNECTION_COLLATION = "UTF8MB4_UNICODE_CI";
const CONNECTION_INIT_SQL = "SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci";

/**
 * Turn a Prisma-style `mysql://` URL into the `mariadb://` URL the driver adapter expects, and make every
 * connection speak utf8mb4 / utf8mb4_unicode_ci — the collation the tables are created with (see
 * prisma/migrations). Without this, string comparisons such as `LIKE` can fail on some hosts with
 * "Illegal mix of collations (utf8mb4_unicode_ci,IMPLICIT) and (utf8mb4_bin,NONE)" (MySQL error 1267).
 *
 * The mariadb driver reads `collation` and `initSql` from the URL query string. Query values are written
 * with %20 (not "+"): the driver decodes with decodeURIComponent, which would leave "+" in the SQL.
 */
export function toDriverUrl(url: string) {
  const u = new URL(url.replace(/^mysql:/, "mariadb:"));
  const p = u.searchParams;
  if (!p.has("connectionLimit")) p.set("connectionLimit", "10");
  // MySQL 8 servers using caching_sha2_password over non-TLS local sockets need this
  if (!p.has("allowPublicKeyRetrieval")) p.set("allowPublicKeyRetrieval", "true");
  if (!p.has("collation")) p.set("collation", CONNECTION_COLLATION);
  if (!p.has("initSql")) p.set("initSql", CONNECTION_INIT_SQL);
  u.search = p.toString().replace(/\+/g, "%20");
  return u.toString();
}

/**
 * Same settings as toDriverUrl(), as a mariadb pool-config object — this is what must be passed to
 * `new PrismaMariaDb(...)`. The adapter re-serialises URL strings with URLSearchParams, which turns the
 * "%20" in `initSql` back into "+" and breaks the SQL; a config object avoids URL encoding altogether.
 */
export function toDriverConfig(url: string) {
  const u = new URL(toDriverUrl(url));
  const cfg: Record<string, string | number | boolean> = {
    host: u.hostname.replace(/^\[|\]$/g, ""),
    user: decodeURIComponent(u.username),
    password: decodeURIComponent(u.password),
    database: decodeURIComponent(u.pathname.replace(/^\//, "")),
  };
  if (u.port) cfg.port = Number(u.port);
  for (const [key, raw] of u.searchParams) {
    const value = decodeURIComponent(raw.replace(/\+/g, "%20"));
    cfg[key] = key === "connectionLimit" ? Number(value) : value === "true" ? true : value === "false" ? false : value;
  }
  return cfg as {
    host: string;
    user: string;
    password: string;
    database: string;
    port?: number;
    connectionLimit: number;
    allowPublicKeyRetrieval: boolean;
    collation: string;
    initSql: string;
    [key: string]: string | number | boolean | undefined;
  };
}
