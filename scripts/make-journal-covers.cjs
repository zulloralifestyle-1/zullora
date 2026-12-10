/* eslint-disable @typescript-eslint/no-require-imports */
// Journal cover images: cream/gold background with arched real-product photos (16:10).
const sharp = require("sharp");
const W = 1200, H = 750;
const P = "public/images/products/";
const COVERS = {
  "perfume-guide": [P + "perfumes/zullora-imagination.webp", P + "perfumes/zullora-qamar.webp", P + "perfumes/zullora-amber-crest.webp"],
  "perfume-buying": [P + "perfumes/zullora-usman.webp", P + "perfumes/zullora-rouge-aura.webp", P + "perfumes/zullora-after-nine.webp"],
  "bouquet-guide": [P + "bouquets/ferrero-white-rose-bouquet.webp", P + "bouquets/crimson-rose-bouquet.webp", P + "bouquets/blush-pink-rose-bouquet.webp"],
  "wedding-gifts": [P + "gifts/mubarak-bridal-gift-box.webp", P + "gifts/happy-engagement-pearl-frame-ring-tray.webp", P + "gifts/nikkah-book-pink-fur.webp"],
  "skincare-routine": [P + "cosmetics/dermive-moisturizing-face-wash.webp", P + "cosmetics/dermive-oily-moisturizer-spf20.webp", P + "cosmetics/clarevo-salicylic-acid-facewash.webp"],
  "watch-guide": [P + "watches/aurelian-blue-baguette-watch.webp", P + "watches/sunburst-gold-ladies-watch.webp", P + "watches/champagne-baguette-two-tone-watch.webp"],
  "home-decor": [P + "plants/pink-red-rose-pot-set-of-2.webp", P + "plants/peach-tulips-pot-set-of-2.webp", P + "plants/white-bud-white-rose-vase-set-of-2.webp"],
};
const arch = (w, h) => Buffer.from(`<svg width="${w}" height="${h}"><path d="M0 ${h} V${w / 2} A${w / 2} ${w / 2} 0 0 1 ${w} ${w / 2} V${h} Z" fill="#fff"/></svg>`);
const stroke = (w, h, sw) => Buffer.from(`<svg width="${w + 2 * sw}" height="${h + 2 * sw}"><path d="M${sw} ${h + sw} V${w / 2 + sw} A${w / 2} ${w / 2} 0 0 1 ${w + sw} ${w / 2 + sw} V${h + sw} Z" fill="none" stroke="#b8935a" stroke-width="${sw}"/></svg>`);
async function piece(src, w, h) {
  const c = await sharp(src).extract({ left: 2, top: 2, width: 4, height: 4 }).stats();
  const white = c.channels.every((ch) => ch.mean > 238);
  return sharp(src).resize(w, h, white ? { fit: "contain", background: "#ffffff" } : { fit: "cover" }).composite([{ input: arch(w, h), blend: "dest-in" }]).png().toBuffer();
}
(async () => {
  const bg = Buffer.from(`<svg width="${W}" height="${H}"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbf7f0"/><stop offset="1" stop-color="#e3d2b5"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#g)"/><rect x="22" y="22" width="${W - 44}" height="${H - 44}" fill="none" stroke="#b8935a" stroke-width="2" opacity=".7"/><rect x="34" y="34" width="${W - 68}" height="${H - 68}" fill="none" stroke="#b8935a" stroke-width="1" opacity=".4"/></svg>`);
  for (const [name, files] of Object.entries(COVERS)) {
    const L = [];
    const add = async (f, w, h, x, y) => { L.push({ input: await piece(f, w, h), left: x, top: y }, { input: stroke(w, h, 3), left: x - 3, top: y - 3 }); };
    await add(files[1], 270, 520, 150, 170);
    await add(files[2], 270, 520, 780, 170);
    await add(files[0], 380, 640, 410, 70);
    await sharp(bg).composite(L).webp({ quality: 80 }).toFile(`public/images/journal/${name}.webp`);
    // Square thumbnail: one large arched hero product on the same background (clear at small sizes).
    const T = 640, tw = 400, th = 520;
    const tbg = Buffer.from(`<svg width="${T}" height="${T}"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbf7f0"/><stop offset="1" stop-color="#e3d2b5"/></linearGradient></defs><rect width="${T}" height="${T}" fill="url(#g)"/><rect x="14" y="14" width="${T - 28}" height="${T - 28}" fill="none" stroke="#b8935a" stroke-width="2" opacity=".6"/></svg>`);
    const tx = (T - tw) / 2, ty = 70;
    await sharp(tbg).composite([{ input: await piece(files[0], tw, th), left: tx, top: ty }, { input: stroke(tw, th, 3), left: tx - 3, top: ty - 3 }]).webp({ quality: 80 }).toFile(`public/images/journal/${name}-thumb.webp`);
    console.log(name);
  }
})();
