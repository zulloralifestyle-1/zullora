/**
 * Pakistani cities ZULLORA delivers to — drives the local-SEO landing pages (/delivery and /delivery/[city]).
 * Content is written per city (climate, occasions, real localities) so each page is genuinely useful,
 * not a find-and-replace copy. Delivery fee / COD come from store settings at render time.
 */
export type City = {
  slug: string;
  name: string;
  province: "Punjab" | "Sindh" | "Khyber Pakhtunkhwa" | "Balochistan" | "Islamabad Capital Territory";
  /** One distinctive sentence about shopping for fragrance/gifts in this city. */
  intro: string;
  /** Climate / lifestyle based fragrance advice. */
  scentTip: string;
  /** Typical occasions people in this city shop for. */
  occasions: string[];
  /** Real localities / neighbourhoods covered. */
  areas: string[];
  /** Slugs of nearby cities for internal linking. */
  nearby: string[];
};

export const CITIES: City[] = [
  {
    slug: "karachi",
    name: "Karachi",
    province: "Sindh",
    intro: "Karachi's coastal humidity and long summers make longevity the first thing shoppers ask about, so we point Karachi customers to deep, warm and woody fragrances that hold on the skin.",
    scentTip: "Humid sea air softens light citrus notes quickly. Choose eau de parfum or attar with oud, amber, musk or sandalwood, and apply to pulse points after moisturising. A light spritz on clothing helps the scent last through a Karachi afternoon.",
    occasions: ["Wedding and valima season gifting", "Eid and Ramadan gift hampers", "Birthday and anniversary surprises", "Corporate gifting for Karachi offices"],
    areas: ["DHA", "Clifton", "Gulshan-e-Iqbal", "North Nazimabad", "PECHS", "Gulistan-e-Jauhar", "Bahadurabad", "Malir"],
    nearby: ["hyderabad", "sukkur"],
  },
  {
    slug: "lahore",
    name: "Lahore",
    province: "Punjab",
    intro: "Lahore is Pakistan's gifting capital — big weddings, big family gatherings and a love of rich, expressive fragrance — and ZULLORA delivers luxury perfumes and gift sets to every part of the city.",
    scentTip: "Lahore's hot, dry summers suit oud, amber and spicy-woody blends, while cooler winter evenings are made for sweeter vanilla, rose and musk fragrances. Keep a fresher eau de parfum for daytime and an attar for events.",
    occasions: ["Shaadi, mehndi and barat gifting", "Eid and festive hampers", "Birthday and anniversary gifts", "Gifts for family abroad sent to Lahore addresses"],
    areas: ["DHA", "Gulberg", "Johar Town", "Model Town", "Bahria Town", "Cantt", "Wapda Town", "Iqbal Town"],
    nearby: ["gujranwala", "sialkot", "faisalabad"],
  },
  {
    slug: "islamabad",
    name: "Islamabad",
    province: "Islamabad Capital Territory",
    intro: "From F-sector professionals to families in the new sectors, Islamabad shoppers tend to favour refined, understated luxury — fragrances and watches that suit the office as well as the evening.",
    scentTip: "Islamabad's milder, greener climate lets lighter and fresher eau de parfum shine in spring and summer, while amber, vanilla and woody scents come into their own in the cold winter months.",
    occasions: ["Office and corporate gifting", "Diplomatic and formal gifting", "Birthday, anniversary and graduation gifts", "Eid and wedding season"],
    areas: ["F-6", "F-7", "F-10", "E-11", "G-13", "DHA", "Bahria Town", "Gulberg Greens"],
    nearby: ["rawalpindi", "abbottabad", "peshawar"],
  },
  {
    slug: "rawalpindi",
    name: "Rawalpindi",
    province: "Punjab",
    intro: "Rawalpindi customers shop ZULLORA for the same luxury perfumes, cosmetics and watches as the capital next door, delivered straight to the door with the option of Cash on Delivery.",
    scentTip: "Warm summers and chilly winters call for a small wardrobe: a fresh scent for the hottest months and a deeper oud or amber for winter. Eau de parfum gives the best balance of strength and value.",
    occasions: ["Wedding and family functions", "Eid gifting", "Gifts for serving and retired officers' families", "Birthdays and anniversaries"],
    areas: ["Saddar", "Bahria Town", "Chaklala Scheme III", "Satellite Town", "DHA", "Westridge", "Adiala Road", "Gulzar-e-Quaid"],
    nearby: ["islamabad", "abbottabad"],
  },
  {
    slug: "faisalabad",
    name: "Faisalabad",
    province: "Punjab",
    intro: "Faisalabad is a busy business city, and its shoppers value gifts that look as good as they smell — boxed fragrance sets, hampers and watches that impress clients and family alike.",
    scentTip: "Faisalabad's intense summer heat is hard on delicate notes. Reach for long-lasting oud, musk and amber, and store your perfume away from sunlight and the car dashboard.",
    occasions: ["Business and client gifting", "Wedding and family events", "Eid hampers", "Birthday and anniversary gifts"],
    areas: ["Peoples Colony", "D Ground", "Madina Town", "Canal Road", "Susan Road", "Gulberg", "Samanabad", "Jaranwala Road"],
    nearby: ["lahore", "sargodha", "gujranwala"],
  },
  {
    slug: "multan",
    name: "Multan",
    province: "Punjab",
    intro: "In Multan, one of the hottest cities in Pakistan, a perfume has to work hard — which is why our oud, attar and amber fragrances are the most popular picks for Multan orders.",
    scentTip: "Extreme summer temperatures break down light fragrances within hours. Go for concentrated attar or eau de parfum with a woody-amber base, and refresh with a small travel size rather than re-spraying heavily.",
    occasions: ["Wedding season gifting", "Eid and Ramadan hampers", "Shrine-visit and family-visit gifts", "Birthdays and anniversaries"],
    areas: ["Cantt", "Gulgasht Colony", "Bosan Road", "Shah Rukn-e-Alam Colony", "New Multan", "Model Town", "Abdali Road", "Chungi No. 9"],
    nearby: ["bahawalpur", "sukkur"],
  },
  {
    slug: "peshawar",
    name: "Peshawar",
    province: "Khyber Pakhtunkhwa",
    intro: "Peshawar has a long tradition of attar and oud, so our oud-forward perfumes and attar gift sets feel right at home with Peshawar customers.",
    scentTip: "Peshawar's hot summers and cool winters both favour rich oud, amber and musk. Oil-based attar is a classic choice for Friday prayers, Eid and weddings, and layers beautifully under a spray perfume.",
    occasions: ["Eid and Friday attar gifting", "Wedding and walima gifts", "Gifts for relatives abroad", "Birthdays and special occasions"],
    areas: ["University Town", "Hayatabad", "Saddar", "Gulbahar", "Defence Colony", "Regi Model Town", "Ring Road", "Board Bazaar"],
    nearby: ["islamabad", "abbottabad"],
  },
  {
    slug: "quetta",
    name: "Quetta",
    province: "Balochistan",
    intro: "Quetta's cold winters and dry air make rich, warm fragrances especially welcome, and ZULLORA delivers perfumes, gift sets and watches across Quetta and nearby areas.",
    scentTip: "Cold, dry air makes fragrance last longer on the skin, so even a light application of a heavier amber, vanilla or oud perfume carries well in a Quetta winter. Moisturise first to keep it from drying out.",
    occasions: ["Winter wedding season", "Eid gifting", "Gifts for family and friends in other cities", "Birthdays and anniversaries"],
    areas: ["Jinnah Road", "Satellite Town", "Cantt", "Samungli Road", "Airport Road", "Brewery Road", "Sariab Road", "Zarghoon Road"],
    nearby: ["sukkur"],
  },
  {
    slug: "hyderabad",
    name: "Hyderabad",
    province: "Sindh",
    intro: "Hyderabad shoppers get the same ZULLORA range as Karachi — luxury perfumes, cosmetics, gifts and watches — with flat-rate delivery and Cash on Delivery to their door.",
    scentTip: "Hot, humid weather in Hyderabad rewards concentrated fragrances. Pick eau de parfum with musk, amber or sandalwood, and keep a small atomiser in your bag for a midday touch-up.",
    occasions: ["Wedding and family events", "Eid and festive hampers", "Birthday and anniversary gifts", "Gifts for relatives in Karachi and abroad"],
    areas: ["Latifabad", "Qasimabad", "Autobhan Road", "Hirabad", "Saddar", "Cantonment", "Heerabad", "Unit No. 8"],
    nearby: ["karachi", "sukkur"],
  },
  {
    slug: "gujranwala",
    name: "Gujranwala",
    province: "Punjab",
    intro: "Gujranwala's family-centred gifting culture means hampers, fragrance sets and watches are always in demand, and ZULLORA brings them to your door across the city.",
    scentTip: "Hot summers and cool winters mean two scent moods. A bright eau de parfum works through the day; save sweeter vanilla, rose and oud blends for evenings, weddings and winter.",
    occasions: ["Wedding and engagement gifting", "Eid hampers", "Birthday and anniversary gifts", "Gifts for family overseas delivered locally"],
    areas: ["Model Town", "Satellite Town", "Citi Housing", "GT Road", "Rahwali Cantt", "Peoples Colony", "Wapda Town", "Gujranwala Cantt"],
    nearby: ["lahore", "sialkot"],
  },
  {
    slug: "sialkot",
    name: "Sialkot",
    province: "Punjab",
    intro: "Sialkot's export and business community shops for polished, presentable gifts, and our boxed fragrance sets and watches suit exactly that need.",
    scentTip: "Sialkot's humid summers call for fragrances with a solid base — musk, amber, sandalwood and oud — while lighter eau de parfum works for cooler months and indoor offices.",
    occasions: ["Business and buyer gifting", "Wedding and family functions", "Eid hampers", "Birthday and anniversary gifts"],
    areas: ["Cantt", "Paris Road", "Kashmir Road", "Defence Road", "Model Town", "Allama Iqbal Road", "Sialkot Cantt", "Rangpura"],
    nearby: ["gujranwala", "lahore"],
  },
  {
    slug: "bahawalpur",
    name: "Bahawalpur",
    province: "Punjab",
    intro: "ZULLORA delivers luxury perfumes, cosmetics, gifts and watches to Bahawalpur with flat-rate delivery, so you do not have to travel to a big city to shop well.",
    scentTip: "Bahawalpur's desert-edge summers are very hot and dry. Strong, long-lasting fragrances such as oud, amber and attar hold up best, and a hydrated skin keeps scent on longer.",
    occasions: ["Wedding and family gatherings", "Eid gifting", "Birthday and anniversary gifts", "Gifts for friends and relatives elsewhere"],
    areas: ["Model Town A", "Model Town B", "Satellite Town", "Cantt", "Farid Gate", "Ahmadpur Road", "Yazman Road", "Shahdadpur Colony"],
    nearby: ["multan"],
  },
  {
    slug: "sukkur",
    name: "Sukkur",
    province: "Sindh",
    intro: "Sukkur customers can order the full ZULLORA range online and have it delivered to their address, with Cash on Delivery available.",
    scentTip: "Sukkur is among the hottest places in Sindh, so choose strong, heat-resistant fragrances — oud, amber, musk — and store bottles somewhere cool and dark.",
    occasions: ["Wedding and family functions", "Eid and Ramadan gifting", "Birthday and anniversary gifts", "Gifts for relatives in other cities"],
    areas: ["Military Road", "Minara Road", "Barrage Colony", "Shikarpur Road", "Airport Road", "Workshop Road", "Lansdowne Road", "Rohri"],
    nearby: ["hyderabad", "multan"],
  },
  {
    slug: "abbottabad",
    name: "Abbottabad",
    province: "Khyber Pakhtunkhwa",
    intro: "Abbottabad's cool, hill-station climate suits warm, deep fragrances year round, and ZULLORA delivers them with Cash on Delivery to homes across the city.",
    scentTip: "In Abbottabad's cooler air, perfume diffuses more slowly, so a lighter hand goes a long way. Amber, vanilla, oud and sandalwood are especially comforting through the long winter.",
    occasions: ["Winter wedding season", "Eid and festive gifting", "Birthday and anniversary gifts", "Gifts for visiting family"],
    areas: ["Mandian", "Supply Bazaar", "Nawan Sher", "Jinnahabad", "Kaghan Colony", "Mansehra Road", "Salhad", "Havelian"],
    nearby: ["islamabad", "rawalpindi", "peshawar"],
  },
  {
    slug: "sargodha",
    name: "Sargodha",
    province: "Punjab",
    intro: "Sargodha shoppers can browse ZULLORA online and have perfumes, cosmetics, gifts and watches brought to their door at a flat delivery rate.",
    scentTip: "Hot summers and dusty air in Sargodha suit richer fragrances with a long dry-down. Oud, musk and amber perform well, and a quick re-application to clothing helps on long days.",
    occasions: ["Wedding and family functions", "Eid hampers", "Birthday and anniversary gifts", "Gifts for friends in other cities"],
    areas: ["Satellite Town", "Cantt", "University Road", "Faisalabad Road", "Lahore Road", "Mateela Town", "Block 22", "Sillanwali Road"],
    nearby: ["faisalabad", "lahore"],
  },
];

export const CITY_BY_SLUG = new Map(CITIES.map((c) => [c.slug, c]));

/** Blog guides linked from city pages (slugs must exist in prisma/seed-content.ts). */
export const CITY_GUIDE_POSTS = [
  { slug: "choose-a-perfume-that-lasts", title: "How to choose a perfume that lasts in Pakistan's heat" },
  { slug: "best-perfumes-for-pakistani-summer", title: "Best perfumes for a Pakistani summer" },
  { slug: "wedding-season-gift-guide-pakistan", title: "Wedding season gift guide for Pakistan" },
];

export function cityFaqs(city: City, fee: string, cod: boolean) {
  return [
    {
      q: `Do you deliver perfumes and gifts to ${city.name}?`,
      a: `Yes. ZULLORA delivers perfumes, cosmetics, gift sets and watches to addresses across ${city.name}, including ${city.areas.slice(0, 4).join(", ")} and nearby areas. Enter your ${city.name} address at checkout.`,
    },
    {
      q: `What is the delivery charge to ${city.name}?`,
      a: `Delivery is a flat ${fee} across Pakistan, including ${city.name}. The exact charge is always shown at checkout before you pay.`,
    },
    {
      q: `Can I pay Cash on Delivery in ${city.name}?`,
      a: cod ? `Yes — Cash on Delivery is available for ${city.name}. You pay the courier when your order arrives.` : `Online payment options are shown at checkout for ${city.name}. See the shipping policy for the latest payment methods.`,
    },
    {
      q: `How can I track my order in ${city.name}?`,
      a: `Once your order ships you receive an update by email, and you can follow it any time on our Track Your Order page using your order number.`,
    },
    {
      q: `Are your perfumes suitable for ${city.name}'s weather?`,
      a: city.scentTip,
    },
    {
      q: "What if I need to return or exchange something?",
      a: `Please read our returns policy for the current conditions, or message us on WhatsApp and we will help you with your ${city.name} order.`,
    },
  ];
}
