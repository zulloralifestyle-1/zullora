import { describe, expect, it } from "vitest";
import mariadb from "mariadb";
import { toDriverConfig, toDriverUrl } from "@/lib/db-url";

const parse = (u: string) => new URL(u).searchParams;

describe("toDriverUrl", () => {
  it("rewrites mysql:// to mariadb:// and keeps credentials/host/db", () => {
    const u = new URL(toDriverUrl("mysql://user:p%40ss@127.0.0.1:3306/shop"));
    expect(u.protocol).toBe("mariadb:");
    expect(u.hostname).toBe("127.0.0.1");
    expect(u.port).toBe("3306");
    expect(u.pathname).toBe("/shop");
    expect(decodeURIComponent(u.password)).toBe("p@ss");
  });

  it("forces utf8mb4_unicode_ci on every connection (fixes MySQL error 1267 on LIKE)", () => {
    const p = parse(toDriverUrl("mysql://u:p@127.0.0.1/db"));
    expect(p.get("collation")).toBe("UTF8MB4_UNICODE_CI");
    expect(p.get("initSql")).toBe("SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci");
  });

  it("keeps the previous defaults (connectionLimit, allowPublicKeyRetrieval)", () => {
    const p = parse(toDriverUrl("mysql://u:p@127.0.0.1/db"));
    expect(p.get("connectionLimit")).toBe("10");
    expect(p.get("allowPublicKeyRetrieval")).toBe("true");
  });

  it("does not override options that are already set", () => {
    const p = parse(toDriverUrl("mysql://u:p@h/db?connectionLimit=3&allowPublicKeyRetrieval=false&collation=UTF8MB4_BIN&initSql=SET%20NAMES%20utf8mb4"));
    expect(p.get("connectionLimit")).toBe("3");
    expect(p.get("allowPublicKeyRetrieval")).toBe("false");
    expect(p.get("collation")).toBe("UTF8MB4_BIN");
    expect(p.get("initSql")).toBe("SET NAMES utf8mb4");
  });

  it("encodes spaces as %20 (the driver's parser does not turn + into a space)", () => {
    const out = toDriverUrl("mysql://u:p@h/db");
    expect(out).not.toMatch(/\+/);
    expect(out).toContain("initSql=SET%20NAMES%20utf8mb4%20COLLATE%20utf8mb4_unicode_ci");
  });

  it("is understood by the mariadb driver itself (collation + initSql parsed from the URL)", () => {
    const opts = mariadb.defaultOptions(toDriverUrl("mysql://u:p@127.0.0.1:3306/db") as never) as unknown as { collation: { name: string }; initSql: string; user: string; database: string };
    expect(opts.collation.name).toBe("UTF8MB4_UNICODE_CI");
    expect(opts.initSql).toBe("SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci");
    expect(opts.user).toBe("u");
    expect(opts.database).toBe("db");
  });
});

describe("toDriverConfig (what PrismaMariaDb actually receives)", () => {
  it("returns a pool config with decoded credentials and the same defaults", () => {
    const c = toDriverConfig("mysql://shop_user:p%40ss%23w@127.0.0.1:3306/shop_db");
    expect(c).toMatchObject({
      host: "127.0.0.1",
      port: 3306,
      user: "shop_user",
      password: "p@ss#w",
      database: "shop_db",
      connectionLimit: 10,
      allowPublicKeyRetrieval: true,
      collation: "UTF8MB4_UNICODE_CI",
      initSql: "SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci",
    });
  });

  it("keeps explicit overrides and uses real spaces in initSql (no + or %20)", () => {
    const c = toDriverConfig("mysql://u:p@h/db?connectionLimit=3&allowPublicKeyRetrieval=false");
    expect(c.connectionLimit).toBe(3);
    expect(c.allowPublicKeyRetrieval).toBe(false);
    expect(c.initSql).not.toMatch(/[+%]/);
  });
});

