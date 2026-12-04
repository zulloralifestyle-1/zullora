import type { PrismaClient } from "../src/generated/prisma/client";
import { ALL_PERMISSIONS, ROLE_DEFINITIONS } from "../src/lib/auth/permissions";

/** Idempotently creates permissions, roles and role↔permission links. */
export async function seedRoles(prisma: PrismaClient) {
  for (const key of ALL_PERMISSIONS) {
    await prisma.permission.upsert({ where: { key }, create: { key, description: key.replace(".", ": ") }, update: {} });
  }
  const perms = await prisma.permission.findMany();
  const permId = new Map(perms.map((p) => [p.key, p.id]));
  for (const def of ROLE_DEFINITIONS) {
    const role = await prisma.role.upsert({
      where: { key: def.key },
      create: { key: def.key, name: def.name, description: def.description, isAdmin: def.isAdmin },
      update: { name: def.name, description: def.description, isAdmin: def.isAdmin },
    });
    await prisma.rolePermission.deleteMany({ where: { roleId: role.id } });
    if (def.permissions.length) {
      await prisma.rolePermission.createMany({
        data: def.permissions.map((p) => ({ roleId: role.id, permissionId: permId.get(p)! })),
        skipDuplicates: true,
      });
    }
  }
}

export const EMIRATE_RATES = [
  { emirate: "PUNJAB", fee: 25000 },
  { emirate: "SINDH", fee: 25000 },
  { emirate: "KHYBER_PAKHTUNKHWA", fee: 25000 },
  { emirate: "BALOCHISTAN", fee: 25000 },
  { emirate: "ISLAMABAD", fee: 25000 },
  { emirate: "GILGIT_BALTISTAN", fee: 25000 },
  { emirate: "AZAD_KASHMIR", fee: 25000 },
] as const;

export async function seedShipping(prisma: PrismaClient) {
  for (const r of EMIRATE_RATES) {
    await prisma.shippingRate.upsert({ where: { emirate: r.emirate }, create: { emirate: r.emirate, fee: r.fee }, update: {} });
  }
}
