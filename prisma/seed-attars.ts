/** ZULLORA attars (10 ml concentrated perfume oil, roll-on). One image each: `<slug>.webp`. Prices in PKR. */
import type { SeedWallet } from "./seed-wallets";

const NAMES = ["Usman", "Qamar", "Pulse", "Noor E Musk", "Imperial Valley", "Elite", "Fiorenza", "Oud Blanc", "Zest Noir", "Veltor", "Rouge Aura", "Amber Crest", "After Nine"];

export const ATTARS: (SeedWallet & { sub?: string; ptype?: string })[] = NAMES.map((n, i) => ({
  name: `Zullora ${n} Attar 10ml`,
  slug: `zullora-${n.toLowerCase().replace(/\s+/g, "-")}-attar`,
  sku: `ZL-AT-${101 + i}`,
  price: 2500,
  short: `${n} concentrated perfume oil in a 10 ml roll-on bottle.`,
  desc: `${n} by ZULLORA is a concentrated attar perfume oil in an easy roll-on bottle. Apply a little to your wrists and neck. Size: 10 ml (0.34 fl oz).`,
  material: "Attar (concentrated perfume oil)",
  single: true,
  ptype: "Attar",
  flags: { isNew: true },
}));

export const ATTAR_CATEGORY = {
  description: "ZULLORA attars: concentrated perfume oils in 5 ml and 10 ml roll-on bottles.",
  seoTitle: "Buy Attar Online in Pakistan",
  seoDescription: "Shop ZULLORA attar, concentrated perfume oil in 5 ml and 10 ml roll-ons, online in Pakistan. Prices in PKR with Cash on Delivery and nationwide delivery.",
  content: `## ZULLORA attars

Concentrated perfume oils in 5 ml and 10 ml roll-on bottles, easy to carry and to apply. Prices are in PKR with Cash on Delivery across Pakistan.`,
};

/** The same attars in the smaller 5 ml bottle. */
export const ATTARS_5ML: typeof ATTARS = ["After Nine", "Qamar", "Rouge Aura", "Amber Crest", "Usman"].map((n, i) => ({
  name: `Zullora ${n} Attar 5ml`,
  slug: `zullora-${n.toLowerCase().replace(/\s+/g, "-")}-attar-5ml`,
  sku: `ZL-AT-${201 + i}`,
  price: 1200,
  short: `${n} concentrated perfume oil in a 5 ml roll-on bottle.`,
  desc: `${n} by ZULLORA is a concentrated attar perfume oil in a small, easy to carry roll-on bottle. Apply a little to your wrists and neck. Size: 5 ml (0.17 fl oz).`,
  material: "Attar (concentrated perfume oil)",
  single: true,
  ptype: "Attar",
  flags: { isNew: true },
}));
