/** ZULLORA wallets. Main image `<slug>.webp` (product shot) and hover image `<slug>-hover.webp` (lifestyle). Prices in PKR. */
export type SeedWallet = { name: string; slug: string; sku: string; price: number; short: string; desc: string; material: string; single?: boolean; flags?: { featured?: boolean; best?: boolean; isNew?: boolean; trending?: boolean } };

export const WALLETS: SeedWallet[] = [
  { name: "Embossed Monogram Leather Wallet", slug: "embossed-monogram-leather-wallet", sku: "ZL-WL-101", price: 900, short: "Black bifold with an all-over embossed monogram and burgundy stitching.", desc: "A refined black bifold wallet in soft leather with a tone-on-tone embossed monogram pattern and contrast burgundy stitching. Multiple card slots and a full-length note compartment.", material: "Leather", flags: { featured: true, isNew: true } },
  { name: "Brown Snap Bifold Wallet", slug: "brown-snap-bifold-wallet", sku: "ZL-WL-102", price: 900, short: "Textured brown bifold with a metal snap closure and gold script.", desc: "A classic brown grained-leather style bifold with a secure metal snap tab, gold-foil script and room for cards, notes and coins.", material: "Faux leather", flags: { best: true, trending: true } },
  { name: "Slim Snap Card Holder Wallet", slug: "slim-snap-card-holder-wallet", sku: "ZL-WL-103", price: 400, short: "Slim dark-brown card wallet with a snap tab and quick-access slots.", desc: "A minimal slim wallet with stitched edges, quick-access card slots and a snap-tab closure. Easy to carry in a front pocket.", material: "Faux leather", flags: { isNew: true } },
];

export const WALLET_CATEGORY_IMAGE = "/images/products/wallets/embossed-monogram-leather-wallet.webp";
