/**
 * Initial CMS content for ZULLORA. Every legal/policy page is flagged `needsReview: true`:
 * the business owner (ideally with a Pakistan legal adviser) must confirm it before launch.
 * Text in [square brackets] marks information only the business can supply.
 */

export const PAGES: {
  slug: string;
  title: string;
  seoTitle: string;
  seoDescription: string;
  needsReview: boolean;
  showInFooter: boolean;
  content: string;
}[] = [
  {
    slug: "about",
    title: "About ZULLORA",
    seoTitle: "About Us – Luxury Lifestyle Store in Pakistan",
    seoDescription:
      "ZULLORA is a luxury lifestyle store in Pakistan offering perfumes, cosmetics, gifts and watches with Cash on Delivery and nationwide delivery.",
    needsReview: true,
    showInFooter: true,
    content: `ZULLORA is a luxury lifestyle destination for Pakistan. We bring together fine perfumes, cosmetics, thoughtful gifts and timeless watches in one place — chosen with care, priced in PKR and delivered to your door.

## Our story

Our emblem is the lotus: a symbol of grace, purity and quiet confidence. ZULLORA was created to make everyday luxury feel personal — the fragrance you are remembered by, the gift that says it perfectly, the watch you wear for years.

## What we stand for

- **Authenticity** — products are sourced with care and described honestly.
- **Service** — real people on WhatsApp, quick replies and simple returns.
- **Convenience** — Cash on Delivery and delivery across Pakistan.

[Business owner: add the founding year, team story and business registration details here.]`,
  },
  {
    slug: "privacy-policy",
    title: "Privacy Policy",
    seoTitle: "Privacy Policy",
    seoDescription: "How ZULLORA collects, uses and protects your personal data.",
    needsReview: true,
    showInFooter: true,
    content: `This policy explains how ZULLORA ("we", "us") handles your personal data when you use our website and place orders.

## What we collect

Your name, phone number, email address and delivery address when you order or create an account; order history; and basic technical data (such as cookies) to keep the site working. With your permission we also use analytics cookies.

## How we use it

To process and deliver orders, send order updates, provide support, prevent fraud and — only if you opt in — send offers.

## Sharing

We share only what is needed with delivery partners and payment providers. We do not sell your data.

## Your rights

You can view, download or ask us to delete your data from **My Account → Profile & Privacy**, or by contacting us. Some order records must be kept for tax and legal purposes.

[Business owner: confirm this policy with a Pakistan legal adviser before launch.]`,
  },
  {
    slug: "terms-and-conditions",
    title: "Terms & Conditions",
    seoTitle: "Terms & Conditions",
    seoDescription: "The terms that apply when you shop at ZULLORA.",
    needsReview: true,
    showInFooter: true,
    content: `By using this website and placing an order you agree to these terms.

## Orders and prices

All prices are in Pakistani Rupees (PKR). An order is confirmed when we contact you or send a confirmation email. We may cancel an order if an item is unavailable or a price was shown in error; you will be refunded in full for any amount already paid.

## Payment

We accept Cash on Delivery and, where enabled, online card payment.

## Delivery, returns and cancellations

See our Shipping Policy, Returns Policy and Cancellation Policy, which form part of these terms.

## Product information

We take care to describe and photograph products accurately; colours and packaging may vary slightly.

## Governing law

These terms are governed by the laws of Pakistan.

[Business owner: confirm these terms with a Pakistan legal adviser before launch.]`,
  },
  {
    slug: "shipping-policy",
    title: "Shipping Policy",
    seoTitle: "Shipping & Delivery Across Pakistan",
    seoDescription: "Delivery charges, delivery times and Cash on Delivery for ZULLORA orders across Pakistan.",
    needsReview: true,
    showInFooter: true,
    content: `## Where we deliver

We deliver to all provinces of Pakistan: Punjab, Sindh, Khyber Pakhtunkhwa, Balochistan, Islamabad, Gilgit-Baltistan and Azad Kashmir. International orders are accepted and the delivery fee is confirmed with you after you order.

## How much is delivery?

Delivery charges are **Rs. 250** across Pakistan (charges may vary according to your location). The exact fee is always shown at checkout before you place your order. Orders above the free-delivery threshold shown on the website qualify for free delivery.

## Delivery times

Orders are packed within 1–2 working days. Delivery usually takes 2–5 working days depending on your city. [Business owner: confirm delivery times.]

## Cash on Delivery

Pay the courier in cash when your parcel arrives. Please keep the exact amount ready.`,
  },
  {
    slug: "returns-policy",
    title: "Returns & Exchanges",
    seoTitle: "Returns & Exchanges Policy",
    seoDescription: "How to return or exchange a ZULLORA order.",
    needsReview: true,
    showInFooter: true,
    content: `## Our promise

If something is not right, tell us within **7 days** of delivery and we will help.

## Eligible returns

Items that arrive damaged, defective or different from what you ordered can be returned or exchanged.

## Hygiene and safety

For hygiene reasons, opened cosmetics, skincare and fragrances cannot be returned unless faulty. Please keep products sealed until you are ready to use them.

## How to return

Message us on WhatsApp or email with your order number and photos. We will arrange collection or tell you where to send the item.`,
  },
  {
    slug: "cancellation-policy",
    title: "Cancellation Policy",
    seoTitle: "Cancellation Policy",
    seoDescription: "How to cancel a ZULLORA order.",
    needsReview: true,
    showInFooter: false,
    content: `You can cancel an order free of charge until it has been packed. Contact us on WhatsApp or by email with your order number as soon as possible. Orders that have already been shipped cannot be cancelled but may be returned under our Returns Policy. Any online payment will be refunded to your original payment method.`,
  },
  {
    slug: "cookie-policy",
    title: "Cookie Policy",
    seoTitle: "Cookie Policy",
    seoDescription: "The cookies ZULLORA uses and how to control them.",
    needsReview: true,
    showInFooter: false,
    content: `We use essential cookies to run the store (your bag and sign-in). With your permission we also use analytics cookies to understand how the site is used. You can change your choice at any time using **Cookie settings** in the footer.`,
  },
  {
    slug: "faq",
    title: "Frequently Asked Questions",
    seoTitle: "FAQ – Delivery, Payment & Returns",
    seoDescription: "Answers about delivery, Cash on Delivery, authenticity and returns at ZULLORA.",
    needsReview: true,
    showInFooter: true,
    content: `## Do you deliver all over Pakistan?

Yes. We deliver to all provinces. Delivery charges are Rs. 250 across Pakistan (charges may vary according to your location).

## Is Cash on Delivery available?

Yes, Cash on Delivery is available across Pakistan. You can also pay online by card where enabled.

## Are your products authentic?

Yes. We describe every product honestly and only sell items we are confident in. Message us on WhatsApp if you would like more detail about any product.

## How long does delivery take?

Usually 2–5 working days depending on your city.

## Can I return a perfume or cosmetic?

Sealed products that arrive damaged or incorrect can be returned or exchanged within 7 days. Opened fragrances and cosmetics cannot be returned for hygiene reasons unless faulty.

## Can you gift-wrap my order?

Yes — message us on WhatsApp after ordering and we will arrange it. [Business owner: confirm gift-wrap availability and price.]

## Do you offer wholesale?

Yes, contact us on WhatsApp for bulk and corporate gifting.`,
  },
  {
    slug: "contact",
    title: "Contact Us",
    seoTitle: "Contact ZULLORA",
    seoDescription: "Contact ZULLORA in Pakistan by WhatsApp, phone or email for help with orders and gifting.",
    needsReview: false,
    showInFooter: true,
    content: `We are happy to help with orders, product advice and gifting. Message us on WhatsApp for the fastest reply.`,
  },
];

export const BLOG_CATEGORIES = [
  { name: "Fragrance Guides", slug: "fragrance-guides", description: "Choosing, wearing and layering perfumes." },
  { name: "Beauty & Care", slug: "beauty-care", description: "Cosmetics and skincare advice for Pakistan's seasons." },
  { name: "Gifting", slug: "gifting", description: "Gift ideas and etiquette for every occasion." },
];

export const BLOG_POSTS: {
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
}[] = [
  {
    title: "How to Choose a Perfume That Lasts in Pakistan's Heat",
    slug: "choose-a-perfume-that-lasts",
    category: "fragrance-guides",
    excerpt: "Notes, concentration and where to apply — a short guide to fragrances that stay with you all day.",
    coverImage: "/images/products/perfumes/oud-royale.webp",
    coverAlt: "Luxury perfume bottle",
    tags: "perfume,fragrance,guide",
    seoTitle: "How to Choose a Long-Lasting Perfume in Pakistan",
    seoDescription: "Understand fragrance notes and concentrations and learn where to apply perfume so it lasts in Pakistan's warm weather.",
    daysAgo: 5,
    content: `Heat changes how a fragrance behaves. Here is how to pick one that lasts.

## Know the concentration

**Eau de parfum** (about 15–20% oils) lasts longer than **eau de toilette**. **Attar** and **parfum** oils last longest.

## Pick warm, deep notes

Oud, amber, musk, sandalwood and vanilla hold up well in warm weather. Fresh citrus notes feel lovely but fade faster.

## Apply to pulse points

Wrists, neck and behind the ears. Moisturise first — fragrance clings to hydrated skin. Do not rub your wrists together.

Browse our [perfume collection](/category/perfumes) or message us on WhatsApp for a personal recommendation.`,
  },
  {
    title: "A Simple Everyday Skincare Routine",
    slug: "simple-everyday-skincare-routine",
    category: "beauty-care",
    excerpt: "Cleanse, moisturise, protect — three steps that work for almost everyone.",
    coverImage: "/images/products/cosmetics/glow-serum.webp",
    coverAlt: "Skincare serum bottle",
    tags: "skincare,beauty",
    seoTitle: "Simple Everyday Skincare Routine",
    seoDescription: "A three-step skincare routine — cleanse, moisturise and protect — for Pakistan's climate.",
    daysAgo: 12,
    content: `You do not need ten products. Start with three.

1. **Cleanse** morning and night with a gentle cleanser.
2. **Moisturise** to keep your skin barrier healthy.
3. **Protect** with sunscreen every morning — even on cloudy days.

Add a serum once your basics feel comfortable. Explore our [cosmetics and skincare](/category/cosmetics).`,
  },
  {
    title: "Gift Ideas for Every Occasion",
    slug: "gift-ideas-for-every-occasion",
    category: "gifting",
    excerpt: "From Eid and weddings to birthdays and corporate thank-yous — gifts that feel considered.",
    coverImage: "/images/products/gifts/luxury-gift-set.webp",
    coverAlt: "Luxury gift set",
    tags: "gifts,eid,wedding",
    seoTitle: "Gift Ideas for Eid, Weddings & Birthdays in Pakistan",
    seoDescription: "Thoughtful perfume, cosmetic and watch gift ideas for Eid, weddings, birthdays and corporate gifting in Pakistan.",
    daysAgo: 20,
    content: `A good gift feels personal. A few reliable ideas:

- **Eid** — a perfume and attar set.
- **Weddings** — a luxury gift hamper or a classic watch.
- **Birthdays** — a skincare set for her, a watch for him.
- **Corporate** — elegant boxed sets; ask us about bulk orders.

See all [gifts](/category/gifts) or message us for help choosing.`,
  },
];
