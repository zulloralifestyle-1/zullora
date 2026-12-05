/** ZULLORA gift hampers. Main image `<slug>.webp` (packshot) and `<slug>-hover.webp` (styled). Prices in PKR. */
import type { SeedWallet } from "./seed-wallets";

export const GIFTS: (SeedWallet & { sub?: string })[] = [
  { name: "Happy Birthday Gift Basket", slug: "happy-birthday-gift-basket", sku: "ZL-GF-101", price: 2000, short: "Woven basket of chocolates and treats with a Happy Birthday card and orange bow.", desc: "A ready-to-gift birthday basket packed with chocolates, snacks and treats in a woven basket, wrapped in red net with an orange bow, white roses and a Happy Birthday card.", material: "Chocolates, snacks, basket", sub: "gift-hampers", flags: { featured: true, isNew: true } },
];
