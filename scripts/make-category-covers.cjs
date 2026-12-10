/* eslint-disable @typescript-eslint/no-require-imports */
// Builds stylish category cover images (arched photo collage on a cream/gold background) from real product photos.
const sharp = require("sharp");
const { execFileSync } = require("child_process");
const W = 1200, H = 1600;
const q = `SELECT c.slug, p.slug, (SELECT url FROM productimage i WHERE i.productId=p.id ORDER BY sortOrder LIMIT 1) FROM category c JOIN category d ON (d.id=c.id OR d.parentId=c.id) JOIN productcategory pc ON pc.categoryId=d.id JOIN product p ON p.id=pc.productId WHERE p.status='ACTIVE' AND p.isDemo=0 GROUP BY c.slug,p.id ORDER BY c.slug, p.isFeatured DESC, p.isBestSeller DESC, p.createdAt DESC`;
const out = execFileSync("C:/xampp/mysql/bin/mysql.exe", ["-uroot", "-N", "-B", "zullora", "-e", q], { encoding: "utf8" });
const by = {};
for (const l of out.trim().split(/\r?\n/)) { const [c, , u] = l.split("\t"); const url = u && u.trim(); if (url && url !== "NULL") (by[c] ||= []).push(url); }
const arch = (w, h) => Buffer.from(`<svg width="${w}" height="${h}"><path d="M0 ${h} V${w / 2} A${w / 2} ${w / 2} 0 0 1 ${w} ${w / 2} V${h} Z" fill="#fff"/></svg>`);
const archStroke = (w, h, c, sw) => Buffer.from(`<svg width="${w + 2 * sw}" height="${h + 2 * sw}"><path d="M${sw} ${h + sw} V${w / 2 + sw} A${w / 2} ${w / 2} 0 0 1 ${w + sw} ${w / 2 + sw} V${h + sw} Z" fill="none" stroke="${c}" stroke-width="${sw}"/></svg>`);
async function piece(url, w, h) {
  const src = "public" + url;
  // Photos on a white studio background are shown whole (padded with white) instead of being cropped.
  const c = await sharp(src).extract({ left: 2, top: 2, width: 4, height: 4 }).stats();
  const white = c.channels.every((ch) => ch.mean > 238);
  const img = await sharp(src).resize(w, h, white ? { fit: "contain", background: "#ffffff" } : { fit: "cover", position: "centre" }).composite([{ input: arch(w, h), blend: "dest-in" }]).png().toBuffer();
  return img;
}
(async () => {
  const bg = Buffer.from(`<svg width="${W}" height="${H}"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbf7f0"/><stop offset="1" stop-color="#e6d6bd"/></linearGradient><radialGradient id="r" cx="0.5" cy="0.38" r="0.6"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs><rect width="${W}" height="${H}" fill="url(#g)"/><rect width="${W}" height="${H}" fill="url(#r)"/><rect x="36" y="36" width="${W - 72}" height="${H - 72}" fill="none" stroke="#b8935a" stroke-width="2" opacity=".75"/><rect x="52" y="52" width="${W - 104}" height="${H - 104}" fill="none" stroke="#b8935a" stroke-width="1" opacity=".45"/></svg>`);
  for (const [slug, urls] of Object.entries(by).filter(([s]) => !process.argv[2] || s === process.argv[2])) {
    const layers = [];
    const add = async (url, w, h, x, y) => {
      const p = await piece(url, w, h);
      const sh = await sharp(p).ensureAlpha().extractChannel(3).blur(18).linear(0.28).toBuffer();
      const shadowImg = await sharp({ create: { width: w, height: h, channels: 3, background: "#5a4326" } }).joinChannel(sh).png().toBuffer();
      layers.push({ input: shadowImg, left: x + 10, top: y + 22 });
      layers.push({ input: p, left: x, top: y });
      layers.push({ input: archStroke(w, h, "#b8935a", 3), left: x - 3, top: y - 3 });
    };
    if (urls.length >= 3) {
      await add(urls[1], 400, 720, 70, 350);
      await add(urls[2], 400, 720, 730, 350);
      await add(urls[0], 660, 1120, 270, 130);
    } else if (urls.length === 2) {
      await add(urls[1], 430, 760, 90, 370);
      await add(urls[0], 640, 1100, 460, 130);
    } else await add(urls[0], 780, 1200, 210, 130);
    await sharp(bg).composite(layers).webp({ quality: 86 }).toFile(`public/images/categories/${slug}.webp`);
    // Wide variant (21:8) for the homepage spotlight banners; the text card covers the left side.
    const WW = 1400, WH = 533;
    const wbg = Buffer.from(`<svg width="${WW}" height="${WH}"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbf7f0"/><stop offset="1" stop-color="#e6d6bd"/></linearGradient></defs><rect width="${WW}" height="${WH}" fill="url(#g)"/><rect x="24" y="24" width="${WW - 48}" height="${WH - 48}" fill="none" stroke="#b8935a" stroke-width="2" opacity=".7"/></svg>`);
    const wl = [];
    const wadd = async (url, w, h, x, y) => {
      const pc = await piece(url, w, h);
      wl.push({ input: pc, left: x, top: y }, { input: archStroke(w, h, "#b8935a", 3), left: x - 3, top: y - 3 });
    };
    const list = urls.slice(0, 4);
    const n = list.length, aw = 220, gap = 27, total = n * aw + (n - 1) * gap, x0 = WW - 60 - total;
    for (let i = 0; i < n; i++) await wadd(list[i], aw, 433 + (i % 2) * 27, x0 + i * (aw + gap), WH - 40 - (433 + (i % 2) * 27));
    await sharp(wbg).composite(wl).webp({ quality: 78 }).toFile(`public/images/categories/${slug}-wide.webp`);
    console.log(slug, urls.length);
  }
})();
