/** ZULLORA starter catalogue: categories, brands, demo products and homepage layout. Prices are in PKR. */

export type SeedCategory = {
  name: string;
  slug: string;
  image?: string;
  description: string;
  seoTitle: string;
  seoDescription: string;
  content?: string;
  showInMenu?: boolean;
  children?: { name: string; slug: string; description: string; image?: string; showInMenu?: boolean }[];
};

const img = (group: string, slug: string) => `/images/products/${group}/${slug}.webp`;
const catImg = (slug: string) => `/images/categories/${slug}.webp`;

export const CATEGORIES: SeedCategory[] = [
  {
    name: "Perfumes",
    slug: "perfumes",
    image: img("perfumes", "oud-royale"),
    description: "Signature eau de parfum, oud and attar for men, women and everyone in between.",
    seoTitle: "Buy Perfumes Online in Pakistan",
    seoDescription: "Shop ZULLORA Eau de Parfum for men and women online in Pakistan. Prices in PKR, Cash on Delivery and nationwide delivery.",
    content: `## Luxury perfumes for Pakistan

From fresh daytime scents to deep oud and amber for evenings, explore fragrances chosen for lasting wear in warm weather. Prices are in PKR with Cash on Delivery across Pakistan.

Not sure what to choose? Read our guide: [How to choose a perfume that lasts](/blog/make-perfume-last-longer-pakistan-heat).`,
    children: [
      { name: "Perfumes for Women", slug: "perfumes-for-women", image: img("perfumes", "rose-velours"), description: "Floral, fruity and warm fragrances for her." },
      { name: "Perfumes for Men", slug: "perfumes-for-men", image: img("perfumes", "noir-absolu"), description: "Woody, spicy and fresh fragrances for him." },
      { name: "Unisex Perfumes", slug: "unisex-perfumes", image: img("perfumes", "santal-blanc"), description: "Fragrances to be shared." },
      { name: "Oud & Attar", slug: "oud-attar", image: img("perfumes", "musk-al-layl-attar"), description: "Traditional oud and concentrated attar oils." },
    ],
  },
  {
    name: "Attars",
    slug: "attars",
    image: img("gifts", "attar-oud-hamper"),
    description: "Concentrated, alcohol-free attar oils and traditional oud, made to last all day.",
    seoTitle: "Buy Attars Online in Pakistan",
    seoDescription: "Shop pure attars, oud oils and concentrated perfume oils online in Pakistan. Prices in PKR with Cash on Delivery and nationwide delivery.",
    content: `## Attars & concentrated oils

Alcohol-free attars with long, skin-close wear — a favourite for Pakistani weather and for gifting. Not sure how to wear one? Read [How to choose a perfume that lasts](/blog/make-perfume-last-longer-pakistan-heat).`,
  },
  {
    name: "Cosmetics",
    slug: "cosmetics",
    image: img("cosmetics", "velvet-matte-lipstick"),
    description: "Makeup and skincare for a radiant, effortless look.",
    seoTitle: "Buy Cosmetics & Skincare Online in Pakistan",
    seoDescription: "Shop makeup and skincare online in Pakistan. Prices in PKR with Cash on Delivery.",
    content: `## Makeup & skincare

Lipsticks, foundation, eye makeup and skincare essentials. New to skincare? Read [A simple everyday skincare routine](/blog/simple-morning-night-skincare-routine).`,
    children: [
      { name: "Makeup", slug: "makeup", image: img("cosmetics", "radiance-palette"), description: "Lips, face and eyes." },
      { name: "Skincare", slug: "skincare", image: img("cosmetics", "glow-serum"), description: "Serums, creams and daily care." },
      { name: "Hair Care", slug: "haircare", image: "/images/products/cosmetics/anagrow-hair-growth-serum.webp", description: "Shampoos, serums and treatments for healthy hair." },
    ],
  },
  {
    name: "Gifts",
    slug: "gifts",
    image: "/images/categories/gifts.webp",
    description: "Beautifully presented gift sets and hampers for every occasion.",
    seoTitle: "Luxury Gifts Online in Pakistan",
    seoDescription: "Buy luxury gift sets and hampers online in Pakistan for Eid, weddings, birthdays and corporate gifting.",
    content: `## Gifts that feel considered

Gift sets, hampers and curated boxes. Read our [gift ideas for every occasion](/blog/bouquet-ideas-birthdays-weddings-graduations), or message us on WhatsApp for bulk and corporate gifting.`,
    children: [
      { name: "Gift Sets", slug: "gift-sets", image: img("gifts", "luxury-gift-set"), description: "Ready-to-gift sets." },
      { name: "Gift Hampers", slug: "gift-hampers", image: img("gifts", "attar-oud-hamper"), description: "Larger curated hampers." },
    ],
  },
  {
    name: "Watches",
    slug: "watches",
    image: img("watches", "classic-leather-mens-watch"),
    description: "Timeless watches for men and women.",
    seoTitle: "Buy Watches Online in Pakistan",
    seoDescription: "Shop men's and women's watches online in Pakistan. Prices in PKR with Cash on Delivery.",
    children: [
      { name: "Men's Watches", slug: "mens-watches", image: img("watches", "chronograph-black"), description: "Classic and sport watches for him." },
      { name: "Women's Watches", slug: "womens-watches", image: img("watches", "rose-gold-ladies-watch"), description: "Elegant watches for her." },
    ],
  },
  {
    name: "Wallets",
    slug: "wallets",
    image: catImg("wallets"),
    description: "Refined wallets and card holders for men and women.",
    seoTitle: "Buy Wallets Online in Pakistan",
    seoDescription: "Shop men's and women's wallets and card holders online in Pakistan. Prices in PKR with Cash on Delivery.",
  },
  {
    name: "Bouquets",
    slug: "bouquets",
    image: catImg("bouquets"),
    description: "Fresh and preserved bouquets, arranged for every occasion.",
    seoTitle: "Order Bouquets Online in Pakistan",
    seoDescription: "Order beautiful bouquets online in Pakistan for birthdays, weddings and celebrations. Prices in PKR with delivery across Pakistan.",
  },
  {
    name: "Artificial Plants",
    slug: "artificial-plants",
    description: "Lifelike artificial plants and greenery for homes, offices and events.",
    seoTitle: "Buy Artificial Plants Online in Pakistan",
    seoDescription: "Shop lifelike artificial plants and greenery online in Pakistan. Prices in PKR with Cash on Delivery and delivery across Pakistan.",
  },
];

export type SeedProduct = {
  name: string;
  slug: string;
  sku: string;
  group: "perfumes" | "cosmetics" | "gifts" | "watches";
  cat: string;
  price: number;
  sale?: number;
  short: string;
  desc: string;
  material: string;
  sizes?: string[];
  flags?: { featured?: boolean; best?: boolean; isNew?: boolean; trending?: boolean };
};

const ML = ["50 ml", "100 ml"];

export const PRODUCTS: SeedProduct[] = [
  { name: "Oud Royale", slug: "oud-royale", sku: "ZL-PF-001", group: "perfumes", cat: "unisex-perfumes", price: 14500, short: "Deep oud with amber and a whisper of saffron.", desc: "A regal, long-lasting eau de parfum built on smoky oud, warm amber and saffron. Made for evenings and special occasions.", material: "Eau de parfum", sizes: ML, flags: { featured: true, best: true } },
  { name: "Amber Nuit", slug: "amber-nuit", sku: "ZL-PF-002", group: "perfumes", cat: "perfumes-for-women", price: 9800, sale: 8500, short: "Warm amber, vanilla and soft musk.", desc: "A glowing, sensual fragrance of amber, vanilla bean and soft musk.", material: "Eau de parfum", sizes: ML, flags: { best: true, trending: true } },
  { name: "Noir Absolu", slug: "noir-absolu", sku: "ZL-PF-003", group: "perfumes", cat: "perfumes-for-men", price: 12000, short: "Black pepper, leather and cedar.", desc: "A confident woody-spicy fragrance of black pepper, smooth leather and dry cedar.", material: "Eau de parfum", sizes: ML, flags: { featured: true, isNew: true } },
  { name: "Rose Velours", slug: "rose-velours", sku: "ZL-PF-004", group: "perfumes", cat: "perfumes-for-women", price: 10500, short: "Damask rose, peony and white musk.", desc: "A velvety floral built on damask rose and peony over soft white musk.", material: "Eau de parfum", sizes: ML, flags: { trending: true, isNew: true } },
  { name: "Santal Blanc", slug: "santal-blanc", sku: "ZL-PF-005", group: "perfumes", cat: "unisex-perfumes", price: 11200, short: "Creamy sandalwood and soft spice.", desc: "Creamy sandalwood with cardamom and a clean, comforting dry-down.", material: "Eau de parfum", sizes: ML, flags: { isNew: true } },
  { name: "Musk Al Layl Attar", slug: "musk-al-layl-attar", sku: "ZL-PF-006", group: "perfumes", cat: "oud-attar", price: 3500, short: "Alcohol-free concentrated musk attar, 12 ml.", desc: "A concentrated, alcohol-free musk attar oil in a roll-on bottle. A little goes a long way.", material: "Attar oil (alcohol-free)", flags: { best: true } },
  { name: "Citrus Aura", slug: "citrus-aura", sku: "ZL-PF-007", group: "perfumes", cat: "perfumes-for-men", price: 7800, sale: 6900, short: "Bergamot, grapefruit and vetiver.", desc: "A bright, energising daytime fragrance with bergamot, grapefruit and vetiver.", material: "Eau de toilette", sizes: ML, flags: { trending: true } },
  { name: "Jasmine Soir", slug: "jasmine-soir", sku: "ZL-PF-008", group: "perfumes", cat: "perfumes-for-women", price: 8900, short: "Night jasmine, tuberose and sandalwood.", desc: "A romantic evening floral of night jasmine and tuberose on a sandalwood base.", material: "Eau de parfum", sizes: ML },
  { name: "Glow Serum", slug: "glow-serum", sku: "ZL-CS-001", group: "cosmetics", cat: "skincare", price: 4200, short: "Vitamin C brightening serum, 30 ml.", desc: "A lightweight vitamin C serum that brightens and evens skin tone. Use in the morning before moisturiser and sunscreen.", material: "30 ml", flags: { best: true, featured: true } },
  { name: "Velvet Matte Lipstick", slug: "velvet-matte-lipstick", sku: "ZL-CS-002", group: "cosmetics", cat: "makeup", price: 1800, short: "Comfortable, long-wear matte colour.", desc: "A creamy matte lipstick with rich colour that stays comfortable through the day.", material: "3.5 g", flags: { trending: true } },
  { name: "Silk Foundation", slug: "silk-foundation", sku: "ZL-CS-003", group: "cosmetics", cat: "makeup", price: 3200, short: "Medium coverage with a natural finish.", desc: "A breathable, buildable foundation with a soft, natural finish.", material: "30 ml", flags: { isNew: true } },
  { name: "Rose Face Cream", slug: "rose-face-cream", sku: "ZL-CS-004", group: "cosmetics", cat: "skincare", price: 2900, sale: 2400, short: "Hydrating day and night cream, 50 ml.", desc: "A rich yet fast-absorbing cream with rose extract to hydrate and soften.", material: "50 ml", flags: { best: true } },
  { name: "Kohl Eyeliner", slug: "kohl-eyeliner", sku: "ZL-CS-005", group: "cosmetics", cat: "makeup", price: 1200, short: "Smudge-resistant intense black kohl.", desc: "A creamy, smudge-resistant kohl pencil for a bold or soft smoky eye.", material: "1.2 g" },
  { name: "Radiance Palette", slug: "radiance-palette", sku: "ZL-CS-006", group: "cosmetics", cat: "makeup", price: 5200, short: "12 warm neutral eyeshadows.", desc: "Twelve blendable matte and shimmer shades in warm neutrals.", material: "12 shades", flags: { featured: true, isNew: true } },
  { name: "Luxury Gift Set", slug: "luxury-gift-set", sku: "ZL-GF-001", group: "gifts", cat: "gift-sets", price: 12500, short: "Perfume, body mist and attar in a keepsake box.", desc: "A beautifully boxed set with a 50 ml eau de parfum, matching body mist and a 12 ml attar.", material: "Gift box", flags: { featured: true, best: true } },
  { name: "Attar & Oud Hamper", slug: "attar-oud-hamper", sku: "ZL-GF-002", group: "gifts", cat: "gift-hampers", price: 18500, short: "Oud, attars and incense in a premium hamper.", desc: "A premium hamper with oud perfume, two attars and incense — ideal for Eid and weddings.", material: "Gift hamper", flags: { trending: true } },
  { name: "Her Beauty Box", slug: "her-beauty-box", sku: "ZL-GF-003", group: "gifts", cat: "gift-sets", price: 7500, short: "Skincare and makeup favourites for her.", desc: "A curated box with a serum, face cream and lipstick.", material: "Gift box", flags: { isNew: true } },
  { name: "Him Grooming Set", slug: "him-grooming-set", sku: "ZL-GF-004", group: "gifts", cat: "gift-sets", price: 8800, short: "Fragrance and grooming essentials for him.", desc: "A gift set with a 50 ml eau de parfum, aftershave balm and travel pouch.", material: "Gift box" },
  { name: "Classic Leather Men's Watch", slug: "classic-leather-mens-watch", sku: "ZL-WT-001", group: "watches", cat: "mens-watches", price: 24500, short: "Clean white dial on a black leather strap.", desc: "A refined dress watch with a clean white dial, slim case and black leather strap.", material: "Stainless steel", flags: { featured: true, best: true } },
  { name: "Rose Gold Ladies Watch", slug: "rose-gold-ladies-watch", sku: "ZL-WT-002", group: "watches", cat: "womens-watches", price: 19800, sale: 17500, short: "Rose-gold case on a soft blush strap.", desc: "A slim, elegant ladies watch with a rose-gold case and soft blush leather strap.", material: "Stainless steel", flags: { trending: true } },
  { name: "Chronograph Black", slug: "chronograph-black", sku: "ZL-WT-003", group: "watches", cat: "mens-watches", price: 28900, short: "Black chronograph with sub-dials.", desc: "A bold all-black chronograph with three sub-dials and a metal bracelet.", material: "Stainless steel / leather", flags: { isNew: true } },
  { name: "Minimal Leather Watch", slug: "minimal-leather-watch", sku: "ZL-WT-004", group: "watches", cat: "womens-watches", price: 15500, short: "Slim minimalist watch on a dark leather strap.", desc: "A clean, minimalist everyday watch with a slim case and soft leather strap.", material: "Stainless steel" },
  { name: "Steel Chronograph Watch", slug: "steel-chronograph-watch", sku: "ZL-WT-005", group: "watches", cat: "mens-watches", price: 32000, short: "Stainless steel chronograph with a blue dial.", desc: "A statement chronograph with a stainless steel bracelet and deep blue dial.", material: "Stainless steel", flags: { best: true } },
  { name: "Gold Heritage Watch", slug: "gold-heritage-watch", sku: "ZL-WT-006", group: "watches", cat: "mens-watches", price: 36500, short: "Gold case, roman numerals, black leather strap.", desc: "A timeless dress watch with a polished gold case, roman numeral dial and black leather strap.", material: "Stainless steel", flags: { isNew: true, featured: true } },
  { name: "Silver Chrono Classic", slug: "silver-chrono-classic", sku: "ZL-WT-007", group: "watches", cat: "mens-watches", price: 27500, sale: 24900, short: "Silver chronograph with a crisp white dial.", desc: "A precise silver chronograph with a white dial and three sub-dials on a leather strap.", material: "Stainless steel", flags: { isNew: true, trending: true } },
  { name: "Noir Gold Strap Watch", slug: "noir-gold-strap-watch", sku: "ZL-WT-008", group: "watches", cat: "mens-watches", price: 31000, short: "Black dial with a champagne-gold strap.", desc: "A refined watch with a black dial, gold accents and a champagne-gold strap.", material: "Stainless steel", flags: { isNew: true, best: true } },
  { name: "Blush Rose Watch", slug: "blush-rose-watch", sku: "ZL-WT-009", group: "watches", cat: "womens-watches", price: 17500, short: "Rose-gold case with a blush strap.", desc: "A delicate ladies watch with a rose-gold case and a soft blush leather strap.", material: "Stainless steel", flags: { isNew: true, trending: true } },
  { name: "Parfum Noir Gold", slug: "parfum-noir-gold", sku: "ZL-PF-009", group: "perfumes", cat: "perfumes-for-men", price: 15800, short: "Dark amber, oud and a touch of gold.", desc: "A deep, luminous parfum of dark amber, oud and warm spice in a black and gold flacon.", material: "Eau de parfum", sizes: ML, flags: { isNew: true, featured: true } },
  { name: "Golden Lip Collection", slug: "golden-lip-collection", sku: "ZL-CS-007", group: "cosmetics", cat: "makeup", price: 6400, short: "A set of satin lipsticks in golden cases.", desc: "A curated set of long-wear satin lipsticks in refined golden cases.", material: "Makeup", flags: { isNew: true, trending: true } },
  { name: "Pro Brush & Powder Set", slug: "pro-brush-powder-set", sku: "ZL-CS-008", group: "cosmetics", cat: "makeup", price: 5900, short: "Soft brushes with a translucent finishing powder.", desc: "A professional set of soft brushes with a translucent powder for a flawless finish.", material: "Makeup", flags: { isNew: true } },
  { name: "Gold Strap Dress Watch", slug: "roman-dial-gold-watch", sku: "ZL-WT-010", group: "watches", cat: "mens-watches", price: 33800, short: "Dark dial with a champagne-gold strap.", desc: "A refined dress watch with a dark dial and a champagne-gold strap.", material: "Stainless steel", flags: { isNew: true, featured: true } },
];

/** "Discover" homepage section order: Attars sits right after Perfumes. */
export const CATEGORY_DISCOVER_SLUGS = ["perfumes", "attars", "cosmetics", "gifts", "watches", "wallets", "bouquets", "artificial-plants"];
export const OLD_DISCOVER_SLUGS = ["perfumes", "cosmetics", "gifts", "watches"];

export const HOMEPAGE_SECTIONS: { key: string; title: string; subtitle?: string; sortOrder: number; isEnabled?: boolean; config?: object }[] = [
  { key: "hero", title: "Hero", sortOrder: 0 },
  { key: "categories", title: "Shop by Category", sortOrder: 2, config: { slugs: CATEGORY_DISCOVER_SLUGS } },
  { key: "trust_strip", title: "Why shop with us", sortOrder: 3 },
  { key: "product_tabs", title: "Shop the Latest", subtitle: "New arrivals, customer favourites and what's trending now", sortOrder: 4, config: { limit: 8 } },
  { key: "dresses", title: "Signature Perfumes", subtitle: "Oud, amber and florals made to last", sortOrder: 5, config: { category: "perfumes" } },
  { key: "shawls", title: "Beauty & Skincare", subtitle: "Radiance, every day", sortOrder: 6, config: { category: "cosmetics" } },
  { key: "bags", title: "Timeless Watches", subtitle: "Craftsmanship you can wear", sortOrder: 8, config: { category: "watches" } },
  { key: "promo_banners", title: "Promotions", sortOrder: 9 },
  { key: "faq", title: "Frequently Asked Questions", subtitle: "Delivery, payment, authenticity and more.", sortOrder: 10, config: { limit: 6 } },
  { key: "testimonials", title: "Customer Feedback", subtitle: "Real words from our customers.", sortOrder: 11 },
  { key: "video_story", title: "The ZULLORA Story", sortOrder: 12, isEnabled: false },
  { key: "seasonal", title: "Seasonal Collections", sortOrder: 1, isEnabled: false },
  { key: "shop_by_price", title: "Shop by Budget", sortOrder: 31, isEnabled: false },
  { key: "brands", title: "Our Brands", sortOrder: 37, isEnabled: false },
  { key: "featured", title: "Featured Pieces", subtitle: "Hand-picked by our team", sortOrder: 33, isEnabled: false, config: { limit: 8 } },
  { key: "gallery", title: "Inspiration", sortOrder: 34, isEnabled: false, config: { images: [] } },
  { key: "whatsapp", title: "Shop with WhatsApp", subtitle: "Personal recommendations and order support — just message us.", sortOrder: 35, isEnabled: false },
  { key: "newsletter", title: "Join the List", subtitle: "Be first to hear about new arrivals and private offers.", sortOrder: 15, isEnabled: false },
  { key: "trust", title: "Why Shop With Us", sortOrder: 36, isEnabled: false },
  { key: "new_arrivals", title: "New Arrivals", subtitle: "Just landed", sortOrder: 20, isEnabled: false, config: { limit: 8 } },
  { key: "best_sellers", title: "Best Sellers", subtitle: "Most loved by our customers", sortOrder: 21, isEnabled: false, config: { limit: 8 } },
  { key: "trending", title: "Trending Now", subtitle: "What's catching eyes this week", sortOrder: 22, isEnabled: false, config: { limit: 8 } },
];

export const PROMO_BANNERS = [
  { placement: "PROMO" as const, eyebrow: "The Bouquet Edit", title: "Flowers That Speak for You", subtitle: "Handcrafted bouquets for birthdays, weddings and every little celebration.", imageUrl: "/images/categories/bouquets.webp", imageAlt: "ZULLORA bouquets", ctaLabel: "Shop Bouquets", ctaHref: "/category/bouquets", sortOrder: 0 },
  { placement: "PROMO" as const, eyebrow: "Gifting", title: "Gifts That Say It Perfectly", subtitle: "Boxed sets and hampers for Eid, weddings and birthdays.", imageUrl: img("gifts", "luxury-gift-set"), imageAlt: "Luxury gift set", ctaLabel: "Shop Gifts", ctaHref: "/category/gifts", sortOrder: 1 },
];

/** Designed cover images (arched photo collage) for categories that contain products. */
export const CATEGORY_COVERS: Record<string, string> = Object.fromEntries(
  ["artificial-plants", "attars", "bouquets", "cosmetics", "gift-hampers", "gifts", "haircare", "makeup", "mens-watches", "perfumes", "perfumes-for-men", "perfumes-for-women", "skincare", "unisex-perfumes", "wallets", "watches", "womens-watches"].map((s) => [s, `/images/categories/${s}.webp`]),
);
