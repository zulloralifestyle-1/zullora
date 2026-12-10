/**
 * ZULLORA Journal — practical guides that match what the store really sells (perfumes, bouquets, gifts, skincare, watches, home décor).
 * No invented statistics or medical/performance claims. Cover images are generated from real product photos (scripts/make-journal-covers.cjs).
 */
export type JournalPost = {
  title: string; slug: string; category: string; excerpt: string; coverImage: string; coverAlt: string; tags: string;
  seoTitle: string; seoDescription: string; daysAgo: number; content: string;
};

/** Older posts that talk about attars/oud or products we no longer sell — hidden (set to Draft) on seed. */
export const RETIRED_POST_SLUGS = [
  "choose-a-perfume-that-lasts", "simple-everyday-skincare-routine", "gift-ideas-for-every-occasion", "best-perfumes-for-pakistani-summer",
  "wedding-season-gift-guide-pakistan", "oud-and-attar-guide-pakistan", "eid-gift-ideas-pakistan", "how-to-buy-perfume-online-in-pakistan",
  "watches-as-gifts-pakistan", "skincare-routine-for-pakistan-seasons", "wedding-makeup-tips-pakistan-summer", "buy-luxury-perfume-online-karachi-lahore-islamabad",
];

export const JOURNAL_POSTS: JournalPost[] = [
  {
    title: "How to Make Your Perfume Last Longer in Pakistan's Heat",
    slug: "make-perfume-last-longer-pakistan-heat",
    category: "fragrance-guides",
    excerpt: "Five simple habits — where to spray, when to apply and how to store — that help an Eau de Parfum stay with you through a hot Pakistani day.",
    coverImage: "/images/journal/perfume-guide.webp", coverAlt: "ZULLORA Imagination, Qamar and Amber Crest perfumes",
    tags: "perfume tips,perfume pakistan,long lasting perfume",
    seoTitle: "How to Make Perfume Last Longer in Pakistan's Heat",
    seoDescription: "Practical tips to make your perfume last longer in Pakistani summers: where to spray, moisturising first, storage and choosing an Eau de Parfum.",
    daysAgo: 2,
    content: `Heat, sweat and air-conditioning all change how a fragrance wears. These habits cost nothing and make a real difference.

## 1. Spray on moisturised skin

Fragrance clings better to hydrated skin than to dry skin. Apply an unscented lotion first, then spray.

## 2. Choose pulse points

Wrists, the base of the neck and behind the ears are warm spots that release scent gently through the day. Avoid rubbing your wrists together — it bruises the top notes.

## 3. Pick the right concentration

An **Eau de Parfum** contains more fragrance oil than an Eau de Toilette, so it generally lasts longer. Our ZULLORA perfumes are Eau de Parfum for exactly this reason.

## 4. Re-apply lightly

Carry a small travel atomiser and add one spray after a few hours instead of over-spraying in the morning.

## 5. Store it well

Keep bottles away from direct sun, bathrooms and cars. A cool, dark drawer keeps the scent true for much longer.

## Where to start

If you are new to ZULLORA, [browse our perfumes](/category/perfumes) — each listing shows notes, size and price, and every order can be paid by Cash on Delivery.`,
  },
  {
    title: "How to Choose a Signature Perfume: A Simple Guide",
    slug: "how-to-choose-signature-perfume",
    category: "fragrance-guides",
    excerpt: "Fresh, floral, woody or amber? A beginner-friendly way to find a scent that feels like you — even when you are buying online.",
    coverImage: "/images/journal/perfume-buying.webp", coverAlt: "ZULLORA Usman, Rouge Aura and After Nine perfumes",
    tags: "signature perfume,buy perfume online pakistan,fragrance families",
    seoTitle: "How to Choose a Signature Perfume — Beginner's Guide",
    seoDescription: "Find your signature perfume: understand fragrance families, read notes, and choose confidently when buying perfume online in Pakistan.",
    daysAgo: 6,
    content: `A signature scent is the one people connect with you. Choosing it online is easier than it sounds if you know what to look for.

## Know the four main families

- **Fresh** — citrus, aquatic and green notes. Light and easy for daytime.
- **Floral** — rose, jasmine and similar notes. Soft and elegant.
- **Woody** — warm, dry and grounding. Popular for evenings.
- **Amber / oriental** — rich, sweet and spicy. Best for cooler months and occasions.

## Read the notes, not just the name

Every product page lists top, heart and base notes. Top notes are what you smell first; the base is what remains hours later. Choose by the base if you want something that lasts.

## Think about when you will wear it

Office and daily wear suit fresher scents. Weddings and dinners suit deeper ones. If you want one bottle for everything, a balanced woody-floral is a safe pick.

## Buying online with confidence

Choose the size that suits your budget, check the notes, and read what other customers say. Orders are Cash on Delivery across Pakistan, and our team is happy to help you choose on WhatsApp.

Ready to look? [See the ZULLORA perfume collection](/category/perfumes).`,
  },
  {
    title: "Bouquet Ideas for Birthdays, Weddings and Graduations",
    slug: "bouquet-ideas-birthdays-weddings-graduations",
    category: "gifting",
    excerpt: "Rose, chocolate and money bouquets that make a gift feel personal — and how to pick the right one for the occasion.",
    coverImage: "/images/journal/bouquet-guide.webp", coverAlt: "Ferrero white rose, crimson rose and blush pink rose bouquets",
    tags: "bouquet pakistan,gift bouquet,birthday gift,graduation gift",
    seoTitle: "Bouquet Gift Ideas for Birthdays, Weddings & Graduations",
    seoDescription: "Choosing a gift bouquet in Pakistan: rose, chocolate and money bouquets for birthdays, weddings, graduations and new babies.",
    daysAgo: 10,
    content: `A bouquet says more than a plain envelope or a boxed item ever could. Here is how to match the bouquet to the moment.

## Birthdays

Bright, playful bouquets work best — think a bouquet that combines flowers with chocolates or a decorative money wreath. Add a handwritten note and it becomes a keepsake.

## Weddings and engagements

White and blush roses feel graceful and photograph beautifully. For a more traditional gesture, a money bouquet doubles as a salami gift the couple will remember.

## Graduations

A graduation rose-and-money bouquet celebrates the achievement and gives something practical. Choose colours that match the university or the graduate's favourite shade.

## Just because

Chocolate and rose bouquets are a lovely way to say thank you or I am thinking of you.

## Tips before you order

- Check the bouquet size on the product page.
- Order a few days ahead for big occasions.
- Add a message so the card feels personal.

[Browse all ZULLORA bouquets](/category/bouquets) — every order can be paid on delivery.`,
  },
  {
    title: "Wedding Gift Ideas: Gift Boxes, Ring Trays and Nikkah Keepsakes",
    slug: "wedding-gift-ideas-pakistan",
    category: "gifting",
    excerpt: "From bridal gift boxes to engagement ring trays and Nikkah books — thoughtful, beautifully presented gifts for Pakistani weddings.",
    coverImage: "/images/journal/wedding-gifts.webp", coverAlt: "Mubarak bridal gift box, engagement ring tray and Nikkah book",
    tags: "wedding gifts pakistan,nikkah gifts,engagement gifts,bridal gift box",
    seoTitle: "Wedding Gift Ideas in Pakistan — Bridal Boxes & Nikkah Gifts",
    seoDescription: "Thoughtful wedding, engagement and Nikkah gift ideas in Pakistan: bridal gift boxes, ring trays, Nikkah books and acrylic signs.",
    daysAgo: 14,
    content: `Wedding season is busy, and a gift that is both useful and beautifully presented always stands out.

## For the bride

A curated bridal gift box — with items such as khussa, bangles, jewellery and small keepsakes — feels special because it is already styled and ready to give.

## For engagements

A decorated ring tray makes the ring exchange look polished and is a lovely memory in photographs.

## For the Nikkah

A Nikkah book with a soft cover and elegant lettering keeps the details of the day. Pair it with a matching pen or ring holder.

## For the venue and photos

Acrylic bride-and-groom signs and welcome pieces add a personal touch to the stage or entrance.

## How to choose

1. Decide who the gift is for — the couple, the bride or the family.
2. Choose a colour that suits the wedding theme.
3. Order early so there is time for gift wrapping and delivery.

[Explore ZULLORA gifts](/category/gifts) and find something ready to present.`,
  },
  {
    title: "A Simple Morning and Night Skincare Routine",
    slug: "simple-morning-night-skincare-routine",
    category: "beauty-care",
    excerpt: "Cleanse, moisturise, protect. A three-step routine that fits busy days — plus what to look for on the label.",
    coverImage: "/images/journal/skincare-routine.webp", coverAlt: "Face wash and moisturiser from the ZULLORA skincare collection",
    tags: "skincare routine,face wash,moisturizer,spf",
    seoTitle: "Simple Morning & Night Skincare Routine for Everyday",
    seoDescription: "A simple skincare routine: cleanse, moisturise and protect with SPF. What to look for when choosing a face wash and moisturiser.",
    daysAgo: 18,
    content: `Good skin does not need ten steps. Three consistent ones are enough for most people.

## Morning

1. **Cleanse** with a gentle face wash to remove oil built up overnight.
2. **Moisturise** — even oily skin needs hydration. Choose a lightweight formula.
3. **Protect** with a moisturiser or cream that includes SPF. In Pakistan's strong sun, this step matters every day, even when it is cloudy.

## Night

1. **Cleanse** to remove sweat, dust and sunscreen.
2. **Moisturise** with a richer formula if your skin feels dry.

## Matching products to your skin

- **Oily or acne-prone skin:** look for a face wash with salicylic acid and a lightweight moisturiser.
- **Dry or sensitive skin:** choose a fragrance-light, soothing moisturiser.
- **Dry patches on body:** a urea-based lotion is commonly used for rough skin.

## Be patient

Give any new product a few weeks before judging it, and introduce only one new product at a time. If you have a skin condition, speak with a doctor or dermatologist.

[Shop skincare at ZULLORA](/category/skincare).`,
  },
  {
    title: "How to Choose a Watch or Bracelet as a Gift",
    slug: "how-to-choose-watch-bracelet-gift",
    category: "gifting",
    excerpt: "Dial colour, bracelet style and sizing — what to check before you gift a watch to him or her.",
    coverImage: "/images/journal/watch-guide.webp", coverAlt: "Blue baguette, sunburst gold and champagne two-tone watches",
    tags: "watch gift pakistan,mens watch,womens watch,bracelet gift",
    seoTitle: "How to Choose a Watch or Bracelet as a Gift",
    seoDescription: "Gift a watch with confidence: how to choose dial colour, bracelet style and size for men and women, plus when a bracelet makes a better gift.",
    daysAgo: 22,
    content: `A watch is personal and long-lasting, which makes it a gift people keep. A few checks help you get it right.

## Match the style to the person

- **Classic and formal:** a two-tone or silver bracelet watch with a clean dial.
- **Bold and modern:** a black case with gold accents or a blue dial.
- **Delicate and elegant (for her):** a slim gold or rose-tone watch, or a bangle watch with a crystal-set case.

## Check the details

- **Bracelet type:** metal bracelets are dressy and durable; make sure it can be adjusted.
- **Dial colour:** blue and champagne suit almost everything.
- **Case size:** compare with the wearer's wrist — smaller wrists suit slimmer cases.

## Consider a bracelet instead

If you are unsure about size or style, a link bracelet is easier to gift and pairs with any outfit.

## Gift it well

Add a short note or pair the watch with a ZULLORA perfume for a complete present.

See the full range of [men's and women's watches](/category/watches).`,
  },
  {
    title: "Artificial Flowers: Easy Home Décor That Never Wilts",
    slug: "artificial-flowers-home-decor-ideas",
    category: "beauty-care",
    excerpt: "Potted roses, tulips and vase sets — styling ideas to bring colour to your living room, bedroom or office without the upkeep.",
    coverImage: "/images/journal/home-decor.webp", coverAlt: "Pink rose pot, peach tulips and white rose vase sets",
    tags: "artificial flowers,home decor pakistan,flower pot,decor ideas",
    seoTitle: "Artificial Flowers for Home Décor — Styling Ideas",
    seoDescription: "Style your home with artificial flowers: potted roses, tulips and vase sets for the living room, bedroom, office and gifts.",
    daysAgo: 26,
    content: `Artificial flowers give you the look of a fresh arrangement with no watering, no wilting and no replacing.

## Living room

A pair of matching pots on a console table or either side of the TV unit gives a balanced, tidy look.

## Bedroom

Soft colours such as blush pink and peach feel calm on a bedside table or dresser.

## Dining table

A low vase set works as a centrepiece — keep it low so guests can see each other.

## Office or shop counter

A small pot adds colour to a desk or reception area.

## Choosing colours

Match the flowers to what is already in the room. Pink and red roses stand out against white or beige walls. Peach and cream tones are softer and suit wooden furniture. If your room already has bold cushions or curtains, pick white blooms so the two do not compete.

## Getting the size right

Measure the spot before you order. A narrow shelf or windowsill suits one small pot. A wide console table can take a pair, or one taller vase set. Leave some empty space around the arrangement so it does not look crowded.

## Where artificial flowers work best

Choose them for places where fresh flowers struggle: rooms without sunlight, a busy entrance, an office that is closed at weekends, or a home where nobody has time to change the water.

## Care tips

- Dust gently with a soft brush or a hairdryer on a cool setting.
- Keep out of direct sunlight to avoid fading.
- Place in sets of two for a polished, symmetrical look.

They also make a thoughtful housewarming gift. [Browse artificial plants](/category/artificial-plants).`,
  },
];
