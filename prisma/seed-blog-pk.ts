/**
 * Local (Pakistan) journal articles — seeded create-if-missing together with the other blog posts.
 * Written for Pakistani readers: seasons, weddings, Eid, cities, Cash on Delivery. No invented statistics or claims.
 */
export const PK_BLOG_CATEGORIES = [
  { name: "Pakistan Guides", slug: "pakistan-guides", description: "Shopping and delivery guides for customers across Pakistan." },
];

type Post = {
  title: string;
  slug: string;
  category: string;
  excerpt: string;
  coverImage: string;
  coverAlt: string;
  tags: string;
  seoTitle: string;
  seoDescription: string;
  daysAgo: number;
  content: string;
};

export const PK_BLOG_POSTS: Post[] = [
  {
    title: "Best Perfumes for a Pakistani Summer",
    slug: "best-perfumes-for-pakistani-summer",
    category: "fragrance-guides",
    excerpt: "From Karachi's humidity to Multan's dry heat — which fragrance families actually survive a Pakistani summer, and how to wear them.",
    coverImage: "/images/products/perfumes/citrus-aura.webp",
    coverAlt: "A fresh citrus perfume bottle for summer",
    tags: "summer perfume,perfume pakistan,fragrance guide",
    seoTitle: "Best Perfumes for a Pakistani Summer",
    seoDescription: "Which perfumes last in Pakistan's summer heat? A simple guide to fragrance families, concentrations and application for Karachi, Lahore, Multan and beyond.",
    daysAgo: 3,
    content: `Summer in Pakistan is long, hot and — depending on the city — either humid or bone dry. Both conditions change how a perfume behaves. Here is what works.

## Why heat changes perfume

Warm skin makes fragrance evaporate faster, so light top notes such as citrus and herbs can vanish in an hour or two. At the same time, a heavy, sugary fragrance can feel overwhelming when it is 40°C outside. The goal is a scent that is **strong enough to last** but **clean enough to wear in heat**.

## Fragrance families that suit the heat

- **Fresh woody and aquatic** — bright but with a woody base that gives staying power. A good everyday choice for the office.
- **Light musk** — soft, skin-like and rarely cloying, even in humid weather.
- **Citrus with an amber or sandalwood base** — you get the freshness at first spray and the longevity later.
- **Light florals such as jasmine** — beautiful in the evening, when it is a little cooler.

Heavy gourmand and very sweet vanilla scents tend to feel better in winter.

## Match the fragrance to your city

- **Karachi and Hyderabad** — humidity softens delicate notes, so pick an eau de parfum or attar with a musk, amber or woody base.
- **Lahore, Faisalabad, Multan** — dry heat rewards concentrated, long-lasting fragrance; keep a small travel size for a touch-up.
- **Islamabad, Abbottabad, Quetta** — milder or cooler air means you can wear lighter scents for longer.

See our city guides for [Karachi](/delivery/karachi), [Lahore](/delivery/lahore) and [Multan](/delivery/multan).

## How to make it last

1. **Moisturise first.** Fragrance clings to hydrated skin.
2. **Spray pulse points** — wrists, neck, behind the ears — and do not rub.
3. **Spray the inside of your clothing** (test a hidden spot first), where scent lasts much longer than on skin.
4. **Store bottles somewhere cool and dark**, never on a window sill or in a hot car.

## Which concentration?

Eau de parfum lasts longer than eau de toilette, and attar oils last longest of all. For summer, an eau de parfum is the best balance. Browse our [perfume collection](/category/perfumes) or read our guide to [choosing a perfume that lasts](/blog/choose-a-perfume-that-lasts).

Delivery is available across Pakistan with Cash on Delivery — see [where we deliver](/delivery).`,
  },
  {
    title: "Wedding Season Gift Guide for Pakistan",
    slug: "wedding-season-gift-guide-pakistan",
    category: "gifting",
    excerpt: "Mehndi, barat, walima — what to give the bride, the groom and the family, with ideas that feel generous without being predictable.",
    coverImage: "/images/products/gifts/luxury-gift-set.webp",
    coverAlt: "A luxury gift set with perfume",
    tags: "wedding gifts pakistan,shaadi gift ideas,luxury gifts",
    seoTitle: "Wedding Season Gift Guide for Pakistan",
    seoDescription: "Thoughtful wedding gift ideas for Pakistan: perfume sets, attar hampers, watches and beauty boxes for the bride, groom and family.",
    daysAgo: 6,
    content: `Pakistani weddings are multi-day celebrations, and almost every guest wants to bring something that feels considered. Cash envelopes are traditional, but a well-chosen gift stands out. Here are ideas that work.

## For the bride

- **A beauty box** with a lipstick, a glow serum and a rose face cream — useful in the busy days before the wedding. See our [beauty and makeup](/category/cosmetics) range.
- **A signature perfume** she will wear on her wedding day and associate with it for years.
- **A gold-tone ladies' watch** — elegant, wearable, and long-lasting. Browse [women's watches](/category/womens-watches).

## For the groom

- **A grooming set** with fragrance and care essentials.
- **A classic leather or steel watch** — a gift that gets worn daily. See [men's watches](/category/mens-watches).
- **An oud or amber perfume** in a gift box.

## For the family

- **Attar and oud hampers** are especially welcome with elders — see [oud and attar](/category/oud-attar) and [gift hampers](/category/gift-hampers).
- **Mixed gift sets** are a safe, generous choice for hosts and in-laws.

## Presentation matters

A beautiful box does half the work. Choose a ready-boxed set so it arrives gift-ready, and add a handwritten card. If you are sending to a relative in another city, we deliver across Pakistan — check [Lahore](/delivery/lahore), [Karachi](/delivery/karachi) and [Islamabad](/delivery/islamabad) delivery details.

## Budgeting without stress

You do not need to spend heavily to look generous. A single beautiful perfume or a boxed beauty set often feels more thoughtful than a larger, generic gift. Browse [all gifts](/category/gifts) and filter by price.

## Order early

Wedding season is busy for couriers. Order a week or more ahead if you are sending to another city, and use Cash on Delivery if the recipient will be home to receive it.`,
  },
  {
    title: "Oud and Attar: A Beginner's Guide for Pakistan",
    slug: "oud-and-attar-guide-pakistan",
    category: "fragrance-guides",
    excerpt: "What oud really is, how attar differs from spray perfume, and how to wear these classic South Asian fragrances today.",
    coverImage: "/images/products/perfumes/musk-al-layl-attar.webp",
    coverAlt: "A bottle of musk attar",
    tags: "oud,attar,musk attar pakistan,traditional perfume",
    seoTitle: "Oud and Attar: A Beginner's Guide for Pakistan",
    seoDescription: "New to oud and attar? Learn the difference between oud, attar and spray perfume, how to apply them, and how to choose one in Pakistan.",
    daysAgo: 9,
    content: `Oud and attar are part of everyday life across Pakistan, from Friday prayers to weddings. If you are new to them, here is a simple introduction.

## What is oud?

Oud (agarwood) is a dark, resinous wood used for centuries in fragrance. Its scent is deep, warm, smoky and slightly sweet. Because it is rich and long-lasting, a little goes a long way.

## What is attar?

Attar (ittar) is a **concentrated perfume oil**, usually alcohol-free. It sits close to the skin and lasts for many hours. Attars can be oud, musk, rose, sandalwood and more.

## Attar vs spray perfume

| | Attar | Spray perfume |
|---|---|---|
| Base | Oil | Alcohol |
| Projection | Close to the skin | Wider scent trail |
| Longevity | Very long | Medium to long |
| Best for | Prayers, daytime, layering | Evenings, events |

## How to wear attar

1. Apply a **tiny amount** to pulse points — wrists, neck or behind the ears.
2. Do not rub; let it warm and settle.
3. Layer with a spray perfume of a similar family for a richer scent.

## Choosing your first oud or attar

- **Start with a blended oud** — pure oud can be intense. A blend with amber or rose is easier to enjoy.
- **Choose musk if you prefer soft** — a clean, skin-like scent.
- **Think of the occasion** — light, clean attars for daily wear; richer oud for weddings and evenings.

Explore our [oud and attar](/category/oud-attar) collection and [unisex perfumes](/category/unisex-perfumes), or give an [attar and oud hamper](/category/gift-hampers) as a gift.

## Caring for attar

Keep the bottle tightly closed, away from sunlight and heat. Good attar improves with a little time and can last for years when stored well.

If you live in Peshawar, Karachi or anywhere else in Pakistan, [check delivery to your city](/delivery).`,
  },
  {
    title: "Eid Gift Ideas in Pakistan: Perfume, Attar and Hampers",
    slug: "eid-gift-ideas-pakistan",
    category: "gifting",
    excerpt: "Simple, meaningful Eid gifts for family, friends and colleagues — with ideas at different budgets.",
    coverImage: "/images/products/gifts/attar-oud-hamper.webp",
    coverAlt: "An attar and oud gift hamper for Eid",
    tags: "eid gifts pakistan,eid ul fitr gifts,eid hampers",
    seoTitle: "Eid Gift Ideas in Pakistan: Perfume, Attar & Hampers",
    seoDescription: "Eid gift ideas for Pakistan — perfumes, attar, hampers, beauty sets and watches for family, friends and colleagues, with delivery across the country.",
    daysAgo: 14,
    content: `Eid is about generosity and time with people you love. A thoughtful gift is a lovely way to show it. Here are ideas for different people and budgets.

## For parents and elders

- **Attar and oud** — traditional, appreciated, and perfect for Eid prayers. See our [oud and attar](/category/oud-attar) range.
- **A gift hamper** with fragrance and other treats. Browse [gift hampers](/category/gift-hampers).

## For your spouse or partner

- **A signature perfume** — choose a fragrance you associate with them.
- **A watch** — a lasting gift. See [men's](/category/mens-watches) and [women's](/category/womens-watches) watches.

## For friends and siblings

- **A boxed beauty set** — lipstick, serum and cream in one gift.
- **A mini fragrance set** to try several scents.

## For colleagues and teachers

- **A simple, elegant perfume or small gift set** — professional and appreciated.

## Eid gifts at different budgets

- **Under a modest budget:** a lipstick, a small perfume or a mini set.
- **Mid-range:** a full-size eau de parfum or a boxed gift set.
- **Premium:** a watch, an oud hamper or a luxury set.

Browse everything in [gifts](/category/gifts).

## Sending gifts to other cities

Family often lives in another city. We deliver across Pakistan, including [Karachi](/delivery/karachi), [Lahore](/delivery/lahore), [Islamabad](/delivery/islamabad), [Peshawar](/delivery/peshawar) and [Multan](/delivery/multan). Order early — couriers are busy before Eid — and use Cash on Delivery if the recipient will be at home.

## A small tip

Add a short handwritten note. It costs nothing and is often what people remember.`,
  },
  {
    title: "How to Buy Perfume Online in Pakistan Safely",
    slug: "how-to-buy-perfume-online-in-pakistan",
    category: "fragrance-guides",
    excerpt: "Buying fragrance online is easy once you know what to check — from clear product details to Cash on Delivery and returns.",
    coverImage: "/images/products/perfumes/oud-royale.webp",
    coverAlt: "A luxury perfume bottle",
    tags: "buy perfume online pakistan,online shopping pakistan,cash on delivery",
    seoTitle: "How to Buy Perfume Online in Pakistan Safely",
    seoDescription: "A practical checklist for buying perfume online in Pakistan: product details, pricing, Cash on Delivery, delivery charges and return policy.",
    daysAgo: 18,
    content: `Buying perfume online is convenient, especially if you do not live near a good fragrance shop. A few simple checks will help you shop with confidence.

## 1. Read the product details

A good listing tells you the name, size (ml), type (eau de parfum, attar), and fragrance notes. If the basics are missing, ask before you order.

## 2. Look at several photos

Clear photos from more than one angle show you the real packaging. On ZULLORA, product pages show multiple images — hover over the picture to see a second view.

## 3. Check the price is clear

Prices should be shown in PKR, with any sale price next to the regular price. Delivery should be stated clearly: ours is a flat rate across Pakistan, shown at checkout before you pay.

## 4. Prefer Cash on Delivery if you are unsure

If it is your first order, Cash on Delivery lets you pay when the parcel arrives. See [where we deliver](/delivery).

## 5. Read the returns policy

Know what happens if something is wrong. Read our [shipping policy](/shipping-policy) and [returns policy](/returns-policy) before you buy.

## 6. Ask for help choosing

Fragrance is personal. If you are unsure, message the seller on WhatsApp and describe what you like — fresh, sweet, woody, floral — and your budget.

## 7. Choose the right type for how you will use it

- Daily and office: eau de parfum, light to medium.
- Evenings and weddings: richer oud and amber.
- Prayers and close-to-skin wear: attar.

Read our guides to [choosing a perfume that lasts](/blog/choose-a-perfume-that-lasts) and the [best perfumes for a Pakistani summer](/blog/best-perfumes-for-pakistani-summer).

## Ready to shop?

Browse our [perfume collection](/category/perfumes), including [perfumes for men](/category/perfumes-for-men), [for women](/category/perfumes-for-women) and [unisex](/category/unisex-perfumes).`,
  },
  {
    title: "Watches as Gifts in Pakistan: How to Choose",
    slug: "watches-as-gifts-pakistan",
    category: "gifting",
    excerpt: "A watch is one of the most lasting gifts you can give. Here is how to choose the right style, size and strap.",
    coverImage: "/images/products/watches/classic-leather-mens-watch.webp",
    coverAlt: "A classic leather strap watch",
    tags: "watch gift pakistan,mens watches,ladies watches",
    seoTitle: "Watches as Gifts in Pakistan: How to Choose",
    seoDescription: "How to choose a watch as a gift in Pakistan: styles, sizes, straps and occasions for men and women, with ideas for every budget.",
    daysAgo: 23,
    content: `A watch is worn every day, which makes it one of the most personal gifts. Choosing well is easier than it looks.

## Decide the style

- **Classic dress watch** — slim, minimal dial, leather strap. Works for office and formal events.
- **Chronograph or sporty** — a more active look with sub-dials and a steel bracelet.
- **Gold-tone** — warm and festive, popular for weddings and Eid.
- **Rose gold and blush** — a soft, feminine choice.

## Get the size right

For most wrists, a case of about 36–40 mm suits women and 40–44 mm suits men. A leather strap is easy to adjust; ask us if you are unsure.

## Think about the strap

- **Leather** — dressy and comfortable; avoid constant water contact.
- **Steel** — durable, easy to clean, great for daily wear.
- **Mesh** — a modern, slim alternative.

## Match the occasion

- **Wedding or engagement:** a gold-tone or rose gold watch.
- **Graduation or first job:** a clean, classic leather watch.
- **Anniversary or birthday:** pick the colour and style the person already wears.

## Ideas by recipient

- **For him:** [men's watches](/category/mens-watches) — a classic leather watch or a steel chronograph.
- **For her:** [women's watches](/category/womens-watches) — rose gold or a gold strap dress watch.

## Care tips

Keep your watch away from perfume spray and water unless it is rated for it, wipe it gently with a soft cloth, and store it in its box.

See all [watches](/category/watches) or the wider [gifts](/category/gifts) range, with delivery across Pakistan — see [city delivery details](/delivery).`,
  },
  {
    title: "A Skincare Routine for Pakistan's Seasons",
    slug: "skincare-routine-for-pakistan-seasons",
    category: "beauty-care",
    excerpt: "Humid summers, dry winters and strong sun: how to adjust a simple skincare routine through the Pakistani year.",
    coverImage: "/images/products/cosmetics/glow-serum.webp",
    coverAlt: "A glow serum for everyday skincare",
    tags: "skincare pakistan,summer skincare,winter skincare",
    seoTitle: "A Skincare Routine for Pakistan's Seasons",
    seoDescription: "Adjust your skincare for Pakistan's hot summers, humid monsoon and dry winters with a simple morning and evening routine.",
    daysAgo: 28,
    content: `Pakistan has real seasons, and your skin notices. A simple routine you adjust through the year works better than a long list of products.

## The basics, any season

**Morning:** cleanse, apply serum if you use one, moisturise, and finish with sunscreen.
**Evening:** cleanse thoroughly, apply serum, then moisturise.

Sunscreen is the single most useful step in a country with strong sun, even on cloudy days.

## Summer (hot and dry, or hot and humid)

- Choose **lighter textures** — gels and fluids feel better than heavy creams.
- Cleanse well after sweating and sun exposure.
- Do not skip moisturiser; oily skin still needs hydration.

## Monsoon

- Humidity can make skin feel greasy; keep your routine simple.
- Wash your face after being out in the rain or damp.

## Autumn and winter (dry)

- Move to a **richer moisturiser** such as a rose face cream.
- Be gentle with cleansing; hot water strips skin.
- Hydrate lips and hands too.

## Cities matter

Karachi's coastal humidity, Lahore's dry heat, Quetta's cold dry air and Islamabad's milder climate each ask a little more or less from your routine. Adjust texture first, products second.

## Build gradually

Introduce one new product at a time and give it a couple of weeks. If your skin is sensitive or you have a skin condition, speak to a dermatologist.

Browse our [skincare](/category/skincare) and [cosmetics](/category/cosmetics) ranges, including a [glow serum](/category/skincare) and [rose face cream](/category/skincare). We deliver across Pakistan — see [delivery details](/delivery).`,
  },
  {
    title: "Wedding Makeup Tips for Pakistani Summers",
    slug: "wedding-makeup-tips-pakistan-summer",
    category: "beauty-care",
    excerpt: "How to keep makeup fresh through a hot, long wedding day — prep, products and touch-ups that actually help.",
    coverImage: "/images/products/cosmetics/velvet-matte-lipstick.webp",
    coverAlt: "A matte lipstick for wedding makeup",
    tags: "wedding makeup pakistan,summer makeup,long lasting makeup",
    seoTitle: "Wedding Makeup Tips for Pakistani Summers",
    seoDescription: "Make your wedding makeup last in Pakistan's heat: skin prep, foundation, lipstick and touch-up tips for long, hot wedding days.",
    daysAgo: 33,
    content: `A Pakistani wedding day can mean many hours, bright lights, crowds and heat. These simple habits help your makeup stay put.

## Start with the skin

- Cleanse and **moisturise well** — makeup lasts longer on hydrated skin.
- Apply sunscreen if you will be outdoors.
- Let each layer settle for a minute before the next.

## Base

- Use a **foundation that suits your skin type**; a silk-finish foundation looks natural in photos.
- Apply in thin layers and **set with powder** where you get shiny, usually the T-zone.
- Use a brush for an even finish — a good brush and powder set makes a real difference.

## Eyes

- Define the eyes with a **smudge-resistant kohl** liner.
- Apply a primer or a touch of concealer on lids if your eyeshadow creases in heat.
- Choose a palette of warm, shimmery shades for evening functions.

## Lips

- A **matte lipstick** holds well in heat. Blot, apply a second thin layer and blot again for staying power.
- Carry the shade in your clutch for touch-ups.

## Keep a tiny touch-up kit

Blotting papers, a small powder, your lipstick and a mini fragrance are all you need.

## Practice first

Try your full look before the day, at the time of day and in the light you will be photographed in.

Browse our [makeup](/category/makeup) range — foundation, lipstick, kohl, palettes and brushes — and [beauty gift boxes](/category/gifts). Delivery is available across Pakistan, including [Lahore](/delivery/lahore), [Karachi](/delivery/karachi) and [Islamabad](/delivery/islamabad).`,
  },
  {
    title: "Where to Buy Luxury Perfume Online in Karachi, Lahore and Islamabad",
    slug: "buy-luxury-perfume-online-karachi-lahore-islamabad",
    category: "pakistan-guides",
    excerpt: "How online ordering, flat-rate delivery and Cash on Delivery work for Pakistan's biggest cities — and beyond.",
    coverImage: "/images/products/perfumes/amber-nuit.webp",
    coverAlt: "Amber perfume bottle",
    tags: "buy perfume online karachi,perfume lahore,perfume islamabad,delivery pakistan",
    seoTitle: "Buy Luxury Perfume Online in Karachi, Lahore & Islamabad",
    seoDescription: "How to order luxury perfumes, cosmetics and gifts online in Karachi, Lahore and Islamabad: flat-rate delivery, Cash on Delivery and tips for each city.",
    daysAgo: 38,
    content: `You do not need to visit a mall to find a good fragrance. Ordering online from ZULLORA works the same in every Pakistani city: choose your products, enter your address and pay on delivery.

## How ordering works

1. **Browse** perfumes, cosmetics, gifts and watches.
2. **Add to cart** — tap the **+** on a product card.
3. **Checkout** with your address and choose Cash on Delivery or another available option.
4. **Track** your parcel with your order number.

## Delivery in the big three

- **Karachi** — popular for long-lasting fragrances that handle humidity. See [Karachi delivery](/delivery/karachi).
- **Lahore** — gifting and wedding-season favourites. See [Lahore delivery](/delivery/lahore).
- **Islamabad and Rawalpindi** — refined everyday scents and office gifts. See [Islamabad delivery](/delivery/islamabad) and [Rawalpindi delivery](/delivery/rawalpindi).

## One flat delivery rate

Delivery is a flat rate across Pakistan, shown at checkout before you pay. There are no city-by-city surprises.

## Smaller cities too

We deliver across Pakistan, including [Faisalabad](/delivery/faisalabad), [Multan](/delivery/multan), [Peshawar](/delivery/peshawar), [Quetta](/delivery/quetta), [Hyderabad](/delivery/hyderabad) and more. See the [full list of cities](/delivery).

## Choosing something suited to your city

Fragrance behaves differently in different weather. Read our guides to the [best perfumes for a Pakistani summer](/blog/best-perfumes-for-pakistani-summer) and [choosing a perfume that lasts](/blog/choose-a-perfume-that-lasts).

## Need help?

Message us on WhatsApp with what you like and your budget, and we will suggest something. Then browse the [perfume collection](/category/perfumes).`,
  },
];
