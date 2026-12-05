import Link from "next/link";
import { ArrowRight, Banknote, MapPin, Truck } from "lucide-react";
import { buildMetadata, breadcrumbLd, faqLd, webPageLd } from "@/lib/seo";
import { getSettings } from "@/lib/settings";
import { formatPKR } from "@/lib/money";
import { CITIES } from "@/lib/cities";
import { Breadcrumbs, JsonLd } from "@/components/ui/primitives";

export const revalidate = 3600;

export const metadata = buildMetadata({
  title: "Perfume, Cosmetics & Gift Delivery Across Pakistan",
  description: "ZULLORA delivers luxury perfumes, cosmetics, gifts and watches to Karachi, Lahore, Islamabad, Rawalpindi, Faisalabad, Multan, Peshawar, Quetta and cities across Pakistan. Cash on Delivery available.",
  path: "/delivery",
  keywords: "perfume delivery Pakistan, online perfume shop Pakistan, luxury gifts Pakistan, cash on delivery perfumes, buy perfume online Karachi Lahore Islamabad",
});

const PROVINCES = ["Punjab", "Sindh", "Islamabad Capital Territory", "Khyber Pakhtunkhwa", "Balochistan"] as const;

export default async function DeliveryIndexPage() {
  const s = await getSettings();
  const fee = formatPKR(s.defaultShippingFee);
  const faqs = [
    { q: "Which cities in Pakistan does ZULLORA deliver to?", a: `ZULLORA delivers across Pakistan, including ${CITIES.map((c) => c.name).join(", ")} and many more cities and towns.` },
    { q: "How much is delivery in Pakistan?", a: `Delivery is a flat ${fee} across Pakistan. The exact charge is shown at checkout before you pay.` },
    { q: "Is Cash on Delivery available?", a: s.codEnabled ? "Yes. Cash on Delivery is available — you pay the courier when your parcel arrives." : "Payment options are shown at checkout." },
    { q: "How do I track my order?", a: "Use the Track Your Order page with your order number, or follow the updates we email you when your order ships." },
  ];
  return (
    <div className="container-luxe pb-24 pt-8">
      <JsonLd data={[webPageLd("Delivery across Pakistan", "/delivery", metadata.description as string), breadcrumbLd([{ name: "Home", path: "/" }, { name: "Delivery across Pakistan", path: "/delivery" }]), faqLd(faqs)]} />
      <Breadcrumbs items={[{ name: "Delivery across Pakistan", path: "/delivery" }]} />

      <header className="mx-auto max-w-3xl py-12 text-center">
        <p className="eyebrow mb-3">Nationwide delivery</p>
        <h1 className="text-4xl sm:text-5xl">Luxury Perfumes &amp; Gifts, Delivered Across Pakistan</h1>
        <p className="mt-5 text-[16px] leading-relaxed text-muted">
          Shop perfumes, cosmetics, gift sets and watches online and have them delivered to your door in Karachi, Lahore, Islamabad and cities across Pakistan — at one flat rate, with Cash on Delivery.
        </p>
      </header>

      <ul className="mx-auto grid max-w-4xl gap-4 sm:grid-cols-3">
        {[
          { Icon: Truck, t: `${fee} flat delivery`, d: "Same rate to every city in Pakistan" },
          { Icon: Banknote, t: s.codEnabled ? "Cash on Delivery" : "Secure checkout", d: s.codEnabled ? "Pay when your order arrives" : "Choose your payment at checkout" },
          { Icon: MapPin, t: "Track your parcel", d: "Updates by email, plus order tracking" },
        ].map(({ Icon, t, d }) => (
          <li key={t} className="flex items-start gap-3 rounded-sm border border-line bg-white p-5">
            <Icon className="mt-0.5 h-6 w-6 shrink-0 text-gold-dark" aria-hidden strokeWidth={1.4} />
            <span>
              <span className="block text-[13px] font-semibold uppercase tracking-[0.1em]">{t}</span>
              <span className="mt-1 block text-[13.5px] text-muted">{d}</span>
            </span>
          </li>
        ))}
      </ul>

      <div className="mx-auto mt-14 max-w-5xl space-y-12">
        {PROVINCES.map((prov) => {
          const list = CITIES.filter((c) => c.province === prov);
          if (!list.length) return null;
          return (
            <section key={prov} aria-label={prov}>
              <h2 className="mb-5 font-serif text-2xl">{prov === "Islamabad Capital Territory" ? "Islamabad" : prov}</h2>
              <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {list.map((c) => (
                  <li key={c.slug}>
                    <Link href={`/delivery/${c.slug}`} className="group flex items-center justify-between rounded-sm border border-line bg-white px-5 py-4 transition-colors hover:border-gold-dark">
                      <span>
                        <span className="block font-serif text-xl">{c.name}</span>
                        <span className="block text-[12.5px] text-muted">Perfumes, gifts &amp; watches in {c.name}</span>
                      </span>
                      <ArrowRight className="h-4 w-4 text-gold-dark transition-transform group-hover:translate-x-1" aria-hidden />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>

      <section className="mx-auto mt-16 max-w-3xl" aria-label="Delivery questions">
        <h2 className="mb-6 text-center font-serif text-3xl">Delivery questions</h2>
        <div className="divide-y divide-line border-y border-line">
          {faqs.map((f) => (
            <details key={f.q} className="group py-4">
              <summary className="cursor-pointer list-none font-medium [&::-webkit-details-marker]:hidden">{f.q}</summary>
              <p className="mt-3 text-[14.5px] leading-relaxed text-muted">{f.a}</p>
            </details>
          ))}
        </div>
        <p className="mt-8 text-center text-[14px] text-muted">
          Not on the list? We deliver across Pakistan — enter your address at checkout or <Link href="/contact" className="link-underline">contact us</Link>.
        </p>
      </section>
    </div>
  );
}
