/**
 * Seed script — `npm run db:seed`
 * Idempotent: safe to run more than once. Existing records edited in the admin
 * panel are NOT overwritten (create-if-missing semantics).
 *
 * Demo products use licensed Unsplash photography and are flagged isDemo=true.
 * They are clearly labelled on the storefront and are NOT linked to any real brand.
 */
import "dotenv/config";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { hash } from "@node-rs/argon2";
import { PrismaClient } from "../src/generated/prisma/client";
import { toDriverConfig } from "../src/lib/db-url";
import { seedRoles, seedShipping } from "./seed-lib";
import { BLOG_CATEGORIES, BLOG_POSTS, PAGES } from "./seed-content";
import { PK_BLOG_CATEGORIES, PK_BLOG_POSTS } from "./seed-blog-pk";
import { JOURNAL_POSTS, RETIRED_POST_SLUGS } from "./seed-journal";
import { WATCHES, WATCH_CATEGORY_IMAGES } from "./seed-watches";
import { WALLETS } from "./seed-wallets";
import { BOUQUETS } from "./seed-bouquets";
import { COSMETICS } from "./seed-cosmetics";
import { GIFTS } from "./seed-gifts";
import { PLANTS } from "./seed-plants";
import { BANGLES } from "./seed-bangles";
import { PERFUMES } from "./seed-perfumes";
import { ATTARS, ATTARS_5ML, ATTAR_CATEGORY } from "./seed-attars";
import { CATEGORIES as SEED_CATEGORIES, PRODUCTS as SEED_PRODUCTS, HOMEPAGE_SECTIONS, PROMO_BANNERS, CATEGORY_DISCOVER_SLUGS, OLD_DISCOVER_SLUGS, CATEGORY_COVERS } from "./seed-catalog";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is not set");
const prisma = new PrismaClient({ adapter: new PrismaMariaDb(toDriverConfig(url)) });

const PKR = (n: number) => Math.round(n * 100);

const CATEGORIES = SEED_CATEGORIES;
const PRODUCTS = SEED_PRODUCTS;

async function main() {
  console.log("Seeding roles & permissions…");
  await seedRoles(prisma);

  // ── Super admin (password from env, never hardcoded) ──
  const adminEmail = (process.env.ADMIN_INITIAL_EMAIL || "zulloralifestyle@gmail.com").toLowerCase();
  const adminPassword = process.env.ADMIN_INITIAL_PASSWORD;
  const superRole = await prisma.role.findUniqueOrThrow({ where: { key: "super_admin" } });
  const existingAdmin = await prisma.user.findUnique({ where: { email: adminEmail } });
  if (!existingAdmin) {
    if (!adminPassword || adminPassword.length < 8) {
      console.warn("⚠ ADMIN_INITIAL_PASSWORD not set (or < 8 chars) — skipping admin creation. Run `npm run admin:create` later.");
    } else {
      await prisma.user.create({
        data: {
          email: adminEmail,
          name: "Store Administrator",
          passwordHash: await hash(adminPassword, { memoryCost: 19456, timeCost: 2, parallelism: 1 }),
          roleId: superRole.id,
          emailVerifiedAt: new Date(),
          mustChangePassword: true,
        },
      });
      console.log(`✔ Super admin created: ${adminEmail} (must change password on first login)`);
    }
  } else {
    console.log(`• Admin ${adminEmail} already exists — left unchanged`);
  }

  console.log("Seeding shipping rates…");
  await seedShipping(prisma);

  console.log("Seeding categories…");
  const addedNewCategories = !(await prisma.category.findUnique({ where: { slug: "attars" }, select: { id: true } }));
  let order = 0;
  for (const c of CATEGORIES) {
    const parent = await prisma.category.upsert({
      where: { slug: c.slug },
      create: { name: c.name, slug: c.slug, showInMenu: c.showInMenu ?? true, image: c.image, description: c.description, content: c.content, seoTitle: c.seoTitle, seoDescription: c.seoDescription, sortOrder: order++ },
      update: {},
    });
    let childOrder = 0;
    for (const ch of c.children ?? []) {
      await prisma.category.upsert({
        where: { slug: ch.slug },
        create: { name: ch.name, slug: ch.slug, image: ch.image, description: ch.description, parentId: parent.id, showInMenu: ch.showInMenu ?? true, sortOrder: childOrder++, seoTitle: `${ch.name} Online in Pakistan`, seoDescription: `${ch.description} Shop ${ch.name.toLowerCase()} online in Pakistan with prices in PKR and Cash on Delivery.` },
        update: {},
      });
    }
  }

  // Event Management was replaced by Artificial Plants: remove the old category (only if it has no products) and fix the homepage list.
  const oldEvent = await prisma.category.findUnique({ where: { slug: "event-management" }, select: { id: true, _count: { select: { products: true, children: true } } } });
  if (oldEvent && oldEvent._count.products === 0 && oldEvent._count.children === 0) {
    await prisma.productCategory.deleteMany({ where: { categoryId: oldEvent.id } });
    await prisma.category.delete({ where: { id: oldEvent.id } });
    console.log("Removed category: Event Management");
  }
  // Bangles are sold under Women's Watches: remove the separate Bangles category (only if it holds no products).
  const oldBangles = await prisma.category.findUnique({ where: { slug: "bangles" }, select: { id: true, _count: { select: { products: true, children: true } } } });
  if (oldBangles && oldBangles._count.products === 0 && oldBangles._count.children === 0) {
    await prisma.productCategory.deleteMany({ where: { categoryId: oldBangles.id } });
    await prisma.category.delete({ where: { id: oldBangles.id } });
    console.log("Removed category: Bangles");
  }
  const discover = await prisma.homepageSection.findUnique({ where: { key: "categories" } });
  const dSlugs = ((discover?.config ?? {}) as { slugs?: string[] }).slugs;
  if (discover && dSlugs?.includes("event-management"))
    await prisma.homepageSection.update({ where: { key: "categories" }, data: { config: { ...((discover.config ?? {}) as object), slugs: dSlugs.map((x) => (x === "event-management" ? "artificial-plants" : x)) } } });

  // Categories with no products are hidden from the storefront (not deleted): re-activate them in the admin panel once they hold products.
  if (process.env.SEED_DEMO_PRODUCTS !== "true") {
    for (const slug of ["oud-attar", "gift-sets"]) {
      const c = await prisma.category.findUnique({ where: { slug }, select: { id: true, isActive: true, _count: { select: { products: true } } } });
      if (c && c.isActive && c._count.products === 0) await prisma.category.update({ where: { id: c.id }, data: { isActive: false } });
    }
  }

  // Designed category covers replace the plain product photos used before (an image uploaded in the admin panel is never replaced).
  for (const [slug, image] of Object.entries(CATEGORY_COVERS)) await prisma.category.updateMany({ where: { slug, OR: [{ image: null }, { image: { startsWith: "/images/products/" } }] }, data: { image } });

  // Photos for categories that were created without one (never replaces an image set in the admin panel).
  for (const c of SEED_CATEGORIES) if (c.image) await prisma.category.updateMany({ where: { slug: c.slug, image: null }, data: { image: c.image } });

  // First run with the new categories (Attars, Wallets, Bouquets, Artificial Plants): put them in the intended order
  // (Attars right after Perfumes) and add them to the homepage "Discover" list — but only if that list is still the old default.
  if (addedNewCategories) {
    for (const [i, c] of SEED_CATEGORIES.entries()) await prisma.category.updateMany({ where: { slug: c.slug, parentId: null }, data: { sortOrder: i } });
    const sec = await prisma.homepageSection.findUnique({ where: { key: "categories" } });
    const cur = ((sec?.config ?? {}) as { slugs?: string[] }).slugs ?? [];
    if (sec && cur.length === OLD_DISCOVER_SLUGS.length && OLD_DISCOVER_SLUGS.every((x) => cur.includes(x)))
      await prisma.homepageSection.update({ where: { key: "categories" }, data: { config: { ...((sec.config ?? {}) as object), slugs: CATEGORY_DISCOVER_SLUGS } } });
  }

  // Demo products (stock photography) are NOT part of the real store. They are only created when
  // SEED_DEMO_PRODUCTS=true (used by the end-to-end test database).
  if (process.env.SEED_DEMO_PRODUCTS === "true") await seedDemoProducts();

  async function seedDemoProducts() {
  console.log("Seeding starter products…");
  const cats = new Map((await prisma.category.findMany({ select: { id: true, slug: true } })).map((c) => [c.slug, c.id]));
  const parentOf = new Map((await prisma.category.findMany({ select: { id: true, parentId: true } })).map((c) => [c.id, c.parentId]));
  let created = 0;
  for (const [idx, p] of PRODUCTS.entries()) {
    if (await prisma.product.findUnique({ where: { slug: p.slug }, select: { id: true } })) continue;
    const catId = cats.get(p.cat)!;
    const catIds = new Set<string>([catId]);
    const parentId = parentOf.get(catId);
    if (parentId) catIds.add(parentId);
    const sizes = p.sizes ?? [null];
    const variants = sizes.map((size, vi) => ({
      sku: `${p.sku}${size ? "-" + size.replace(/\s+/g, "").toUpperCase() : ""}`,
      size,
      color: null as string | null,
      colorHex: null as string | null,
      stock: 6 + ((idx * 7 + vi * 3) % 9),
      sortOrder: vi,
    }));
    const regular = PKR(p.price);
    const sale = p.sale ? PKR(p.sale) : null;
    const product = await prisma.product.create({
      data: {
        name: p.name,
        slug: p.slug,
        sku: p.sku,
        shortDescription: p.short,
        description: `${p.desc}

**Please note:** this is a sample product shown with an illustration while our catalogue is being set up.`,
        categoryId: catId,
        regularPrice: regular,
        salePrice: sale,
        price: sale ?? regular,
        isOnSale: Boolean(sale),
        material: p.material,
        status: "ACTIVE",
        isDemo: true,
        isFeatured: Boolean(p.flags?.featured),
        isBestSeller: Boolean(p.flags?.best),
        isNewArrival: Boolean(p.flags?.isNew),
        isTrending: Boolean(p.flags?.trending),
        salesCount: p.flags?.best ? 20 - (idx % 7) : idx % 5,
        viewCount: 50 + ((idx * 37) % 200),
        seoDescription: `${p.short} Shop online at ZULLORA with prices in PKR, Cash on Delivery and delivery across Pakistan.`.slice(0, 300),
        images: { create: [{ url: `/images/products/${p.group}/${p.slug}.webp`, alt: p.name, sortOrder: 0 }, { url: `/images/products/${p.group}/${p.slug}-2.webp`, alt: `${p.name} – alternate view`, sortOrder: 1 }] },
        categories: { create: [...catIds].map((categoryId) => ({ categoryId })) },
        variants: { create: variants },
      },
      include: { variants: true },
    });
    await prisma.inventoryTransaction.createMany({
      data: product.variants.map((v) => ({ variantId: v.id, change: v.stock, stockAfter: v.stock, reason: "INITIAL" as const, note: "Seed stock (sample)" })),
    });
    created++;
  }
  console.log(`✔ ${created} sample products created`);
  }

  if (process.env.SEED_DEMO_PRODUCTS !== "true") await seedWatchCollection(); // the e2e test database keeps its sample products

  if (process.env.SEED_DEMO_PRODUCTS !== "true") {
    // Remove every remaining sample (demo) product in all categories; products added by the owner (isDemo = false) are never touched.
    const demoRemoved = (await prisma.product.deleteMany({ where: { isDemo: true } })).count;
    if (demoRemoved) console.log(`✔ ${demoRemoved} sample products removed (all categories)`);
    await seedSimpleCollection("wallets", "wallets", WALLETS);
    await seedSimpleCollection("bouquets", "bouquets", BOUQUETS);
    await seedSimpleCollection("cosmetics", "cosmetics", COSMETICS, undefined, true);
    await seedSimpleCollection("gifts", "gifts", GIFTS, undefined, true);
    await seedSimpleCollection("perfumes", "perfumes", PERFUMES, undefined, true);
    await seedSimpleCollection("artificial-plants", "plants", PLANTS);
    await seedAttarCollection();
    await seedSimpleCollection("womens-watches", "bangles", BANGLES.map((b) => ({ ...b, ptype: "Bangle set" })));
  }

  // Attars: its own category, shown right after Perfumes. Category setup runs only when the first attars are added,
  // so later changes made in the admin panel are kept.
  async function seedAttarCollection() {
    const cat = await prisma.category.findUnique({ where: { slug: "attars" }, select: { id: true } });
    if (!cat) return;
    const firstTime = !(await prisma.product.findUnique({ where: { slug: ATTARS[0].slug }, select: { id: true } }));
    await seedSimpleCollection("attars", "attars", ATTARS);
    await seedSimpleCollection("attars", "attars", ATTARS_5ML);
    if (!firstTime) return;
    await prisma.category.update({ where: { id: cat.id }, data: { ...ATTAR_CATEGORY, name: "Attar", image: "/images/categories/attars.webp", isActive: true, showInMenu: true } });
    const top = await prisma.category.findMany({ where: { parentId: null }, orderBy: { sortOrder: "asc" }, select: { id: true, slug: true } });
    const ordered = top.filter((c) => c.slug !== "attars");
    ordered.splice(ordered.findIndex((c) => c.slug === "perfumes") + 1, 0, { id: cat.id, slug: "attars" });
    for (const [i, c] of ordered.entries()) await prisma.category.update({ where: { id: c.id }, data: { sortOrder: i } });
    const sec = await prisma.homepageSection.findUnique({ where: { key: "categories" } });
    const slugs = ((sec?.config ?? {}) as { slugs?: string[] }).slugs;
    if (sec && slugs && !slugs.includes("attars")) {
      const next = [...slugs];
      next.splice(next.indexOf("perfumes") + 1, 0, "attars");
      await prisma.homepageSection.update({ where: { key: "categories" }, data: { config: { ...((sec.config ?? {}) as object), slugs: next } } });
    }
  }

  function productTypeFor(cat: string, sub?: string) {
  return sub === "haircare" ? "Hair care" : sub === "skincare" ? "Skincare" : cat === "bouquets" ? "Bouquet" : cat === "wallets" ? "Wallet" : cat === "gifts" ? "Gift box" : cat === "artificial-plants" ? "Artificial plant" : cat === "bangles" ? "Bangle set" : cat === "cosmetics" ? "Cosmetics" : null;
  }

  async function seedSimpleCollection(catSlug: string, dir: string, items: ((typeof WALLETS)[number] & { sub?: string; ptype?: string })[], coverImage?: string, removeSamples = false) {
    console.log(`Seeding ${catSlug}…`);
    const cat = await prisma.category.findUnique({ where: { slug: catSlug }, select: { id: true } });
    if (!cat) return;
    const subs = new Map((await prisma.category.findMany({ where: { parentId: cat.id }, select: { id: true, slug: true } })).map((c) => [c.slug, c.id]));
    let removed = 0;
    if (removeSamples) {
      // Remove the sample (demo) products in this category and its sub-categories; products added by the owner are never touched.
      const ids = [cat.id, ...subs.values()];
      removed = (await prisma.product.deleteMany({ where: { isDemo: true, OR: [{ categoryId: { in: ids } }, { categories: { some: { categoryId: { in: ids } } } }] } })).count;
    }
    let created = 0;
    for (const [idx, w] of items.entries()) {
      if (await prisma.product.findUnique({ where: { slug: w.slug }, select: { id: true } })) continue;
      const regular = PKR(w.price);
      const own = (w.sub && subs.get(w.sub)) || cat.id;
      const base = `/images/products/${dir}/${w.slug}`;
      const stock = 10 + ((idx * 4) % 7);
      const product = await prisma.product.create({
        data: {
          name: w.name,
          slug: w.slug,
          sku: w.sku,
          shortDescription: w.short,
          description: w.desc,
          categoryId: own,
          regularPrice: regular,
          price: regular,
          material: w.material,
          productType: w.ptype ?? productTypeFor(catSlug, w.sub),
          isCustomizable: /customis|notes are added/i.test(w.desc + " " + w.short),
          customNote: /customis|notes are added/i.test(w.desc + " " + w.short) ? (/notes are added/i.test(w.desc) ? "Notes are added by the customer. Flowers, colours and message can be customised." : "Can be customised to your own choice.") : null,
          status: "ACTIVE",
          isDemo: false,
          // Bangle sets sit under Women's Watches: back-date them so the watches are listed first (newest first).
          createdAt: new Date(Date.now() - idx * 60_000 - (catSlug === "womens-watches" ? 30 * 86_400_000 : 0)),
          isFeatured: Boolean(w.flags?.featured),
          isBestSeller: Boolean(w.flags?.best),
          isNewArrival: Boolean(w.flags?.isNew),
          isTrending: Boolean(w.flags?.trending),
          seoDescription: `${w.short} Shop online at ZULLORA with prices in PKR, Cash on Delivery and delivery across Pakistan.`.slice(0, 300),
          images: { create: [{ url: `${base}.webp`, alt: w.name, sortOrder: 0 }, ...(w.single ? [] : [{ url: `${base}-hover.webp`, alt: `${w.name} styled`, sortOrder: 1 }])] },
          categories: { create: [...new Set([own, cat.id])].map((categoryId) => ({ categoryId })) },
          variants: { create: [{ sku: w.sku, size: null, color: null, colorHex: null, stock, sortOrder: 0 }] },
        },
        include: { variants: true },
      });
      await prisma.inventoryTransaction.createMany({ data: product.variants.map((v) => ({ variantId: v.id, change: v.stock, stockAfter: v.stock, reason: "INITIAL" as const, note: "Seed stock" })) });
      created++;
    }
    if (coverImage) await prisma.category.updateMany({ where: { slug: catSlug, OR: [{ image: null }, { image: { startsWith: "/images/categories/" } }] }, data: { image: coverImage } });
    if (catSlug === "cosmetics") {
      // Category cover photos: only replace the old sample photos, never an image chosen in the admin panel.
      const covers: Record<string, [string, string]> = { cosmetics: ["velvet-matte-lipstick", "white-cover-beauty-cream"], skincare: ["glow-serum", "white-cover-all-white-skin-polisher"] };
      for (const [slug, [oldImg, newImg]] of Object.entries(covers)) await prisma.category.updateMany({ where: { slug, image: `/images/products/cosmetics/${oldImg}.webp` }, data: { image: `/images/products/cosmetics/${newImg}.webp` } });
    }
    console.log(`✔ ${catSlug}: ${removed} sample products removed, ${created} added`);
  }

  async function seedWatchCollection() {
    console.log("Seeding watch collection…");
    const cats = new Map((await prisma.category.findMany({ where: { slug: { in: ["watches", "mens-watches", "womens-watches"] } }, select: { id: true, slug: true, parentId: true } })).map((c) => [c.slug, c]));
    const parent = cats.get("watches");
    if (!parent) return;
    // Remove the sample (demo) watches; products added by the owner are never touched.
    const removed = await prisma.product.deleteMany({ where: { isDemo: true, OR: [{ categoryId: { in: [...cats.values()].map((c) => c.id) } }, { categories: { some: { categoryId: { in: [...cats.values()].map((c) => c.id) } } } }] } });
    let created = 0;
    for (const [idx, w] of WATCHES.entries()) {
      if (await prisma.product.findUnique({ where: { slug: w.slug }, select: { id: true } })) continue;
      const cat = cats.get(w.cat)!;
      const regular = PKR(w.price);
      const sale = w.sale ? PKR(w.sale) : null;
      const base = `/images/products/watches/${w.slug}`;
      const stock = 8 + ((idx * 5) % 9);
      const product = await prisma.product.create({
        data: {
          name: w.name,
          slug: w.slug,
          sku: w.sku,
          shortDescription: w.short,
          description: w.desc,
          categoryId: cat.id,
          regularPrice: regular,
          salePrice: sale,
          price: sale ?? regular,
          isOnSale: Boolean(sale),
          material: w.material,
          productType: w.sku.startsWith("ZL-BR") ? "Bracelet" : "Watch",
          status: "ACTIVE",
          isDemo: false,
          createdAt: new Date(Date.now() - idx * 60_000), // listing is newest-first: watches first, then bracelets
          isFeatured: Boolean(w.flags?.featured),
          isBestSeller: Boolean(w.flags?.best),
          isNewArrival: Boolean(w.flags?.isNew),
          isTrending: Boolean(w.flags?.trending),
          seoDescription: `${w.short} Shop online at ZULLORA with prices in PKR, Cash on Delivery and delivery across Pakistan.`.slice(0, 300),
          images: { create: [{ url: `${base}.webp`, alt: w.name, sortOrder: 0 }, ...(w.second ? [{ url: `${base}-hover.webp`, alt: `${w.name} on the wrist`, sortOrder: 1 }] : [])] },
          categories: { create: [cat.id, parent.id].filter((v, i, a) => a.indexOf(v) === i).map((categoryId) => ({ categoryId })) },
          variants: { create: [{ sku: w.sku, size: null, color: null, colorHex: null, stock, sortOrder: 0 }] },
        },
        include: { variants: true },
      });
      await prisma.inventoryTransaction.createMany({ data: product.variants.map((v) => ({ variantId: v.id, change: v.stock, stockAfter: v.stock, reason: "INITIAL" as const, note: "Seed stock" })) });
      created++;
    }
    // Cover photos: only replace the old sample-watch photos, never an image chosen in the admin panel.
    for (const [slug, image] of Object.entries(WATCH_CATEGORY_IMAGES)) {
      await prisma.category.updateMany({ where: { slug, OR: [{ image: null }, { image: { startsWith: "/images/products/watches/" } }] }, data: { image } });
    }
    console.log(`✔ Watches: ${removed.count} sample products removed, ${created} added`);
  }

  console.log("Seeding homepage, banners & settings…");
  for (const s of HOMEPAGE_SECTIONS) {
    await prisma.homepageSection.upsert({
      where: { key: s.key },
      create: { key: s.key, title: s.title, subtitle: s.subtitle, sortOrder: s.sortOrder, isEnabled: s.isEnabled ?? true, config: s.config },
      update: {},
    });
  }
  // Homepage category banners play a short looping video (set when no video is configured yet; later admin changes are kept).
  const BANNER_VIDEOS: Record<string, { video: string; old: string[] }> = {
    shawls: { video: "/videos/beauty-glow.webm", old: ["/videos/beauty-zl.webm", "/videos/beauty-skincare.webm"] },
    dresses: { video: "/videos/perfume-mist.webm", old: ["/videos/perfume-zl.webm", "/videos/perfume-press.webm", "/videos/perfume-sun.webm", "/videos/perfume-drops.webm"] },
    bags: { video: "/videos/watch-gold.webm", old: ["/videos/watch-zl.webm", "/videos/watch-showcase.webm"] },
  };
  for (const [key, v] of Object.entries(BANNER_VIDEOS)) {
    const sec = await prisma.homepageSection.findUnique({ where: { key } });
    const cfg = (sec?.config ?? {}) as { video?: string };
    if (sec && (!cfg.video || v.old.includes(cfg.video))) await prisma.homepageSection.update({ where: { key }, data: { config: { ...(cfg as object), video: v.video } } });
  }
  // Show the customer reviews section (right after the FAQ) with the "Write a review" form. Only real, moderated reviews are ever displayed.
  await prisma.homepageSection.updateMany({ where: { key: "testimonials", isEnabled: false }, data: { isEnabled: true } });
  // Promo cards now use the stylish category cover collages.
  await prisma.banner.updateMany({ where: { placement: "PROMO", imageUrl: "/images/products/perfumes/amber-nuit.webp" }, data: { imageUrl: "/images/categories/perfumes.webp" } });
  await prisma.banner.updateMany({ where: { placement: "PROMO", imageUrl: "/images/products/gifts/luxury-gift-set.webp" }, data: { imageUrl: "/images/categories/gifts.webp" } });
  await prisma.banner.updateMany({ where: { placement: "PROMO", ctaHref: "/category/perfumes" }, data: { eyebrow: "The Bouquet Edit", title: "Flowers That Speak for You", subtitle: "Handcrafted bouquets for birthdays, weddings and every little celebration.", imageUrl: "/images/categories/bouquets.webp", imageAlt: "ZULLORA bouquets", ctaLabel: "Shop Bouquets", ctaHref: "/category/bouquets" } });
  // The hero video is now a WebM with the ZULLORA logo (the old MP4 file was removed).
  await prisma.banner.updateMany({ where: { imageUrl: "/images/hero-woman-perfume.jpg" }, data: { imageUrl: "/images/hero-woman-perfume-poster.webp" } });
  await prisma.banner.updateMany({ where: { videoUrl: { in: ["/videos/hero-woman-perfume.mp4", "/videos/hero-zl.webm"] } }, data: { videoUrl: "/videos/hero-v2.webm" } });
  if ((await prisma.banner.count()) === 0) {
    await prisma.banner.createMany({
      data: [
        {
          placement: "HERO",
          eyebrow: "Every moment deserves elegance",
          title: "Scent of Luxury, Crafted for Pakistan",
          subtitle: "Signature perfumes, radiant cosmetics, thoughtful gifts and timeless watches — delivered across Pakistan with Cash on Delivery.",
          videoUrl: "/videos/hero-v2.webm",
          imageUrl: "/images/hero-woman-perfume-poster.webp",
          mobileImageUrl: null,
          imageAlt: "A woman spraying perfume on her wrist",
          ctaLabel: "Shop Now",
          ctaHref: "/shop",
          cta2Label: "Explore Collections",
          cta2Href: "/collections",
          sortOrder: 0,
        },
        ...PROMO_BANNERS,
      ],
    });
  }

  console.log("Seeding pages & blog…");
  for (const p of PAGES) {
    await prisma.page.upsert({
      where: { slug: p.slug },
      create: { slug: p.slug, title: p.title, content: p.content, seoTitle: p.seoTitle, seoDescription: p.seoDescription, needsReview: p.needsReview, showInFooter: p.showInFooter },
      update: {},
    });
  }
  for (const c of [...BLOG_CATEGORIES, ...PK_BLOG_CATEGORIES]) {
    await prisma.blogCategory.upsert({ where: { slug: c.slug }, create: c, update: {} });
  }
  const blogCats = new Map((await prisma.blogCategory.findMany()).map((c) => [c.slug, c.id]));
  for (const b of [...BLOG_POSTS, ...PK_BLOG_POSTS]) {
    await prisma.blogPost.upsert({
      where: { slug: b.slug },
      create: {
        title: b.title,
        slug: b.slug,
        excerpt: b.excerpt,
        content: b.content,
        coverImage: b.coverImage,
        coverAlt: b.coverAlt,
        tags: b.tags,
        seoTitle: b.seoTitle,
        seoDescription: b.seoDescription,
        categoryId: blogCats.get(b.category),
        status: "PUBLISHED",
        publishedAt: new Date(Date.now() - b.daysAgo * 86400000),
      },
      update: {},
    });
  }

  // Journal: publish ZULLORA-specific guides and hide older posts about attars / removed products.
  for (const b of JOURNAL_POSTS) {
    const data = { title: b.title, excerpt: b.excerpt, content: b.content, coverImage: b.coverImage, coverAlt: b.coverAlt, tags: b.tags, seoTitle: b.seoTitle, seoDescription: b.seoDescription, categoryId: blogCats.get(b.category), status: "PUBLISHED" as const };
    await prisma.blogPost.upsert({ where: { slug: b.slug }, create: { slug: b.slug, ...data, publishedAt: new Date(Date.now() - b.daysAgo * 86400000) }, update: {} });
  }
  await prisma.blogPost.updateMany({ where: { slug: { in: RETIRED_POST_SLUGS }, status: "PUBLISHED" }, data: { status: "DRAFT" } });

  // On-page SEO: replace outdated attar wording and too-short descriptions on the policy pages.
  await prisma.category.updateMany({ where: { slug: "perfumes", seoDescription: { contains: "attars" } }, data: { seoDescription: "Shop ZULLORA Eau de Parfum for men and women online in Pakistan. Prices in PKR, Cash on Delivery and nationwide delivery." } });
  const POLICY_SEO: Record<string, string> = {
    "privacy-policy": "How ZULLORA collects, uses and protects your personal data when you shop with us, and the choices you have over your information.",
    "terms-and-conditions": "The terms that apply when you shop at ZULLORA: orders, pricing in PKR, Cash on Delivery, delivery, returns and your responsibilities.",
    "returns-policy": "How to return or exchange a ZULLORA order in Pakistan: eligible items, timelines, condition requirements and how to start a request.",
    "cancellation-policy": "How to cancel a ZULLORA order in Pakistan before it ships, what happens after dispatch, and who to contact for help.",
    "cookie-policy": "The cookies ZULLORA uses, why we use them and how you can accept, refuse or change your cookie choices at any time.",
  };
  for (const [slug, desc] of Object.entries(POLICY_SEO)) await prisma.page.updateMany({ where: { slug, seoDescription: { in: ["How ZULLORA collects, uses and protects your personal data.", "The terms that apply when you shop at ZULLORA.", "How to return or exchange a ZULLORA order.", "How to cancel a ZULLORA order.", "The cookies ZULLORA uses and how to control them."] } }, data: { seoDescription: desc } });

  // Category texts that still link to retired journal posts now point to the current guides.
  const MOVED_GUIDES: Record<string, string> = {"choose-a-perfume-that-lasts":"make-perfume-last-longer-pakistan-heat","best-perfumes-for-pakistani-summer":"make-perfume-last-longer-pakistan-heat","oud-and-attar-guide-pakistan":"how-to-choose-signature-perfume","how-to-buy-perfume-online-in-pakistan":"how-to-choose-signature-perfume","buy-luxury-perfume-online-karachi-lahore-islamabad":"how-to-choose-signature-perfume","wedding-season-gift-guide-pakistan":"wedding-gift-ideas-pakistan","wedding-makeup-tips-pakistan-summer":"simple-morning-night-skincare-routine","simple-everyday-skincare-routine":"simple-morning-night-skincare-routine","skincare-routine-for-pakistan-seasons":"simple-morning-night-skincare-routine","gift-ideas-for-every-occasion":"bouquet-ideas-birthdays-weddings-graduations","eid-gift-ideas-pakistan":"wedding-gift-ideas-pakistan","watches-as-gifts-pakistan":"how-to-choose-watch-bracelet-gift"};
  for (const c of await prisma.category.findMany({ where: { content: { contains: "/blog/" } }, select: { id: true, content: true } })) {
    const next = c.content!.replace(/\/blog\/([a-z0-9-]+)/g, (m, slug: string) => (MOVED_GUIDES[slug] ? `/blog/${MOVED_GUIDES[slug]}` : m));
    if (next !== c.content) await prisma.category.update({ where: { id: c.id }, data: { content: next } });
  }

  // Fuller text for pages Google crawled but did not index. Only replaces the original wording, never admin edits.
  const FULLER_TEXT = [
    { slug: "white-cover-rice-beauty-cream", old: "White Cover Rice Beauty Cream made with natural ingredients, for everyday face care.", next: "White Cover Rice Beauty Cream is a face cream for your everyday care routine. The pack describes it as made with natural ingredients.\n\nIt comes boxed, in a cream-coloured carton with a rice grain design and the White Cover name on the front, so it is easy to recognise when it arrives.\n\n**How to use it:** start with a clean, dry face and apply a small amount. As with any new cream, try a little on your inner arm first and check the ingredient list on the pack if you have sensitive skin or allergies.\n\nOrder it online from anywhere in Pakistan and pay with Cash on Delivery. You can pair it with our other [skincare products](/category/skincare)." },
    { slug: "silky-face-fit-me-powder", old: "Silky Face Fit Me! pressed compact powder with a soft finish. Comes with a powder puff.", next: "Silky Face Fit Me! is a pressed compact powder with a soft finish, and it comes with a powder puff.\n\nThe slim square case is black with a window that shows the powder, and it fits easily into a handbag for touch-ups during the day.\n\n**How to use it:** press the puff lightly into the powder, tap off any extra, then pat it onto your face. Use it over foundation to set your base, or on its own for a light everyday look.\n\nShades can look different from screen to screen, so message us on WhatsApp if you would like help before ordering. We deliver across Pakistan with Cash on Delivery. See more in [makeup](/category/makeup)." },
    { slug: "pink-red-rose-pot-set-of-2", old: "Two lifelike rose arrangements in textured white ceramic pots with a gold band: one with pink roses and purple blossoms, one with red roses and cream blooms. Sold as a set of 2 pieces. Needs no watering.", next: "Two lifelike rose arrangements in textured white ceramic pots with a gold band: one with pink roses and purple blossoms, one with red roses and cream blooms. Sold as a set of 2 pieces. Needs no watering.\n\n**Where they look good:** place one at each end of a console table or TV unit for a balanced look, or split them between a dressing table and a study desk. The white and gold pots sit comfortably with both light and dark furniture.\n\n**Care:** dust the petals and leaves now and then with a soft brush, and keep them out of strong direct sunlight so the colours stay bright.\n\nThe set also works as a housewarming or wedding present. We deliver across Pakistan with Cash on Delivery. Browse more [artificial plants](/category/artificial-plants)." },
  ];
  for (const t of FULLER_TEXT) await prisma.product.updateMany({ where: { slug: t.slug, description: t.old }, data: { description: t.next } });
  const flowers = JOURNAL_POSTS.find((p) => p.slug === "artificial-flowers-home-decor-ideas")!;
  const originalFlowers = flowers.content.replace(/## Choosing colours[\s\S]*?(?=## Care tips)/, "");
  await prisma.blogPost.updateMany({ where: { slug: flowers.slug, content: originalFlowers }, data: { content: flowers.content } });

  // Social pages: if settings were already saved in admin with these left blank, fill them in.
  const savedSocial = await prisma.websiteSetting.findUnique({ where: { key: "social" } });
  if (savedSocial) {
    const social = savedSocial.value as Record<string, string>;
    await prisma.websiteSetting.update({ where: { key: "social" }, data: { value: { ...social, facebook: social.facebook || "https://www.facebook.com/share/1G3LePAFjo/", tiktok: social.tiktok || "https://www.tiktok.com/@zullora4" } } });
  }

  // Example coupon — created INACTIVE so no discount goes live without the owner's decision.
  await prisma.coupon.upsert({
    where: { code: "WELCOME10" },
    create: { code: "WELCOME10", description: "10% off first order (example — activate in admin if wanted)", type: "PERCENTAGE", value: 10, minSubtotal: PKR(3000), maxDiscount: PKR(1500), perCustomerLimit: 1, isActive: false },
    update: {},
  });

  console.log("✔ Seed complete");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
