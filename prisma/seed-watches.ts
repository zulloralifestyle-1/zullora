/**
 * ZULLORA watch & bracelet collection. Each product has a main image (`<slug>.webp`) and a
 * wrist / lifestyle image (`<slug>-2.webp`) in /public/images/products/watches (a few have only a main image).
 * Prices are in PKR.
 */
export type SeedWatch = {
  name: string;
  slug: string;
  sku: string;
  cat: "mens-watches" | "womens-watches";
  price: number;
  sale?: number;
  short: string;
  desc: string;
  material: string;
  second: boolean;
  flags?: { featured?: boolean; best?: boolean; isNew?: boolean; trending?: boolean };
};

const SS = "Stainless steel";

export const WATCHES: SeedWatch[] = [
  { name: "Aurelian Blue Baguette Watch", slug: "aurelian-blue-baguette-watch", sku: "ZL-WT-101", cat: "mens-watches", price: 3500, short: "Blue dial, two-tone bracelet and a crystal-set bezel.", desc: "A statement two-tone watch with a deep blue textured dial, gold-tone bezel set with sparkling crystals and a polished steel and gold bracelet.", material: SS, second: true, flags: { featured: true, isNew: true } },
  { name: "Royal Blue Two-Tone Watch", slug: "royal-blue-two-tone-watch", sku: "ZL-WT-102", cat: "mens-watches", price: 3500, short: "Blue dial with a brushed gold bezel and two-tone bracelet.", desc: "A refined everyday watch with a blue horizontal-stripe dial, brushed gold-tone bezel and a durable two-tone bracelet.", material: SS, second: true, flags: { best: true, trending: true } },
  { name: "Champagne Baguette Two-Tone Watch", slug: "champagne-baguette-two-tone-watch", sku: "ZL-WT-103", cat: "mens-watches", price: 3500, short: "Champagne dial framed by a crystal baguette bezel.", desc: "A luminous champagne dial inside a gold-tone case with a baguette-crystal bezel, on a polished two-tone bracelet.", material: SS, second: true, flags: { featured: true, trending: true } },
  { name: "Pearl Dial Presidential Watch", slug: "pearl-dial-presidential-watch", sku: "ZL-WT-104", cat: "mens-watches", price: 5000, short: "Silver pearl dial with a fluted bezel and steel bracelet.", desc: "A classic silver watch with a pearl-white crystal-marker dial, fluted bezel, date window and a smooth steel presidential bracelet.", material: SS, second: true, flags: { best: true } },
  { name: "Sapphire Blue Diamond Bezel Watch", slug: "sapphire-blue-diamond-bezel-watch", sku: "ZL-WT-105", cat: "mens-watches", price: 3500, short: "Deep blue dial with a crystal-set bezel and jubilee bracelet.", desc: "A bright blue sunburst dial with crystal hour markers, a sparkling crystal bezel and a polished jubilee-style bracelet.", material: SS, second: true, flags: { isNew: true, trending: true } },
  { name: "Sunburst Gold Ladies Watch", slug: "sunburst-gold-ladies-watch", sku: "ZL-WT-201", cat: "womens-watches", price: 1500, short: "Gold dial with a crystal sunburst bezel and leaf bracelet.", desc: "A delicate gold ladies watch with a sparkling crystal sunburst bezel, champagne dial and a leaf-link bracelet.", material: "Alloy, crystal", second: true, flags: { featured: true, best: true } },
  { name: "Noir Crystal Ladies Watch", slug: "noir-crystal-ladies-watch", sku: "ZL-WT-202", cat: "womens-watches", price: 1500, short: "Silver watch with black and clear crystal bracelet.", desc: "An elegant evening watch with a crystal-set sunburst bezel and a bracelet of clear and black stones.", material: "Alloy, crystal", second: true, flags: { trending: true } },
  { name: "Blush Pink Enamel Ladies Watch", slug: "blush-pink-enamel-ladies-watch", sku: "ZL-WT-203", cat: "womens-watches", price: 1500, short: "Pink enamel bangle watch with a crystal-set case.", desc: "A dainty rectangular watch with a blush gradient dial, crystal-set case and a pink enamel bangle bracelet.", material: "Alloy, enamel, crystal", second: true, flags: { isNew: true, trending: true } },
  { name: "Mint Enamel Ladies Watch", slug: "mint-enamel-ladies-watch", sku: "ZL-WT-204", cat: "womens-watches", price: 1500, short: "Mint enamel bangle watch with a crystal-set case.", desc: "A fresh mint-and-gold bangle watch with a gradient dial, crystal-set case and enamel bracelet.", material: "Alloy, enamel, crystal", second: true, flags: { isNew: true } },
  { name: "Noir Crown Link Bracelet", slug: "noir-crown-link-bracelet", sku: "ZL-BR-101", cat: "mens-watches", price: 1500, short: "Black and steel link bracelet with a gold-tone crown plate.", desc: "A bold men's link bracelet in black and steel with a brushed black plate, gold-tone crown emblem and three crystal accents.", material: SS, second: true, flags: { isNew: true, best: true } },
  { name: "Midnight Black Crown Bracelet", slug: "midnight-black-crown-bracelet", sku: "ZL-BR-102", cat: "mens-watches", price: 1500, short: "All-black link bracelet with a gold-tone crown plate.", desc: "A sleek all-black link bracelet with a matte plate, gold-tone crown and crystal accents. Easy to dress up or down.", material: SS, second: true, flags: { trending: true } },
  { name: "Gold & Silver Crown Link Bracelet", slug: "gold-silver-crown-link-bracelet", sku: "ZL-BR-103", cat: "mens-watches", price: 1500, short: "Two-tone gold and steel link bracelet.", desc: "A polished two-tone link bracelet with a gold-tone brushed plate, crown emblem and crystal accents.", material: SS, second: true, flags: {} },
  { name: "Solid Gold Crown Link Bracelet", slug: "solid-gold-crown-link-bracelet", sku: "ZL-BR-104", cat: "mens-watches", price: 1500, short: "Full gold-tone link bracelet with a crown plate.", desc: "A confident full gold-tone link bracelet with a brushed ID plate, engraved crown and crystal accents.", material: SS, second: true, flags: { isNew: true } },
  { name: "Gold Link Chain Bracelet", slug: "gold-link-chain-bracelet", sku: "ZL-BR-105", cat: "mens-watches", price: 1200, short: "Polished gold-tone watch-link chain bracelet.", desc: "A clean, polished gold-tone link bracelet inspired by classic watch bands. Comfortable for everyday wear.", material: SS, second: true, flags: { best: true } },
  { name: "Steel Link Chain Bracelet", slug: "steel-link-chain-bracelet", sku: "ZL-BR-106", cat: "mens-watches", price: 1200, short: "Brushed and polished steel watch-link bracelet.", desc: "A durable steel link bracelet with a brushed and polished finish — a versatile everyday accessory.", material: SS, second: true },
  { name: "Two-Tone Link Chain Bracelet", slug: "two-tone-link-chain-bracelet", sku: "ZL-BR-107", cat: "mens-watches", price: 1200, short: "Gold and steel watch-link bracelet.", desc: "A refined link bracelet pairing gold-tone outer links with a brushed steel centre.", material: SS, second: true, flags: { trending: true } },
  { name: "Senstar Sapphire Black & Gold Watch", slug: "senstar-sapphire-black-gold-watch", sku: "ZL-WT-106", cat: "mens-watches", price: 4500, short: "Black ceramic-look case and bracelet with gold trim and crystal markers.", desc: "A black and gold sapphire watch with a silver sunburst dial, crystal hour markers, date window and a matching two-tone bracelet.", material: "Stainless steel", second: true, flags: { isNew: true } },
  { name: "Bestwin Diamond-Case Black Watch", slug: "bestwin-diamond-case-black-watch", sku: "ZL-WT-107", cat: "mens-watches", price: 3000, short: "Black steel watch with a faceted blue-tint case and curved date display.", desc: "A modern black stainless steel watch with a faceted diamond-cut case and a curved digital-style time display.", material: "Stainless steel", second: false, flags: { isNew: true } },
  { name: "CD Collection Purple Crystal Ladies Watch", slug: "cd-collection-purple-crystal-ladies-watch", sku: "ZL-WT-205", cat: "womens-watches", price: 1600, short: "Silver bracelet watch with a purple striped dial and crystal-set bezel.", desc: "A sparkling ladies quartz watch with a purple striped dial, crystal-set sunburst bezel and a silver bracelet with clear and pink stones.", material: "Alloy, crystal", second: true, flags: { isNew: true } },
];

/** Category cover photos for Watches and its two sub-categories. */
export const WATCH_CATEGORY_IMAGES: Record<string, string> = {
  watches: "/images/products/watches/aurelian-blue-baguette-watch.webp",
  "mens-watches": "/images/products/watches/royal-blue-two-tone-watch.webp",
  "womens-watches": "/images/products/watches/sunburst-gold-ladies-watch.webp",
};
