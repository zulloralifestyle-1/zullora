/** ZULLORA signature perfumes (50 ml eau de parfum). One image each: `<slug>.webp`. Prices in PKR. */
import type { SeedWallet } from "./seed-wallets";

const base = { material: "Eau de parfum", single: true } as const;

export const PERFUMES: (SeedWallet & { sub?: string; ptype?: string })[] = [
  { ...base, name: "Zullora Qamar Eau de Parfum 50ml", slug: "zullora-qamar", sku: "ZL-PF-101", price: 3500, short: "Warm amber and woods under a desert moon, 50 ml eau de parfum.", desc: "Qamar by ZULLORA is a warm, resinous eau de parfum with amber and woody notes, inspired by a desert night under the crescent moon. 50 ml (1.7 fl oz).", sub: "unisex-perfumes", ptype: "Perfume", flags: { isNew: true } },
  { ...base, name: "Zullora After Nine Eau de Parfum 50ml", slug: "zullora-after-nine", sku: "ZL-PF-102", price: 3500, short: "A dark, modern evening fragrance, 50 ml eau de parfum.", desc: "After Nine by ZULLORA is a deep, modern evening fragrance with dark florals and amber, made for the city after dark. 50 ml (1.7 fl oz).", sub: "perfumes-for-men", ptype: "Perfume", flags: { isNew: true } },
  { ...base, name: "Zullora Rouge Aura Eau de Parfum 50ml", slug: "zullora-rouge-aura", sku: "ZL-PF-103", price: 3500, short: "Rich red, spicy-amber eau de parfum, 50 ml.", desc: "Rouge Aura by ZULLORA is a rich, glowing eau de parfum with spiced amber and warm red notes. 50 ml (1.7 fl oz).", sub: "perfumes-for-women", ptype: "Perfume", flags: { isNew: true } },
  { ...base, name: "Zullora Usman Eau de Parfum 50ml", slug: "zullora-usman", sku: "ZL-PF-104", price: 3500, short: "Woody, mossy and amber eau de parfum for men, 50 ml.", desc: "Usman by ZULLORA is a woody, mossy eau de parfum with amber warmth and a fresh evergreen edge. 50 ml (1.7 fl oz).", sub: "perfumes-for-men", ptype: "Perfume", flags: { isNew: true } },
  { ...base, name: "Zullora Amber Crest Eau de Parfum 50ml", slug: "zullora-amber-crest", sku: "ZL-PF-105", price: 3500, short: "Golden amber and smoky woods, 50 ml eau de parfum.", desc: "Amber Crest by ZULLORA is a golden, smoky eau de parfum built on glowing amber and woods. 50 ml (1.7 fl oz).", sub: "unisex-perfumes", ptype: "Perfume", flags: { isNew: true } },
];
