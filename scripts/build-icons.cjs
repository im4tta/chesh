/**
 * Draws the favicon, home-screen icons and share picture from public/cast.
 *
 *   node scripts/build-icons.cjs      after `npm run build`, for the font
 *
 * Needs Playwright with Chromium.
 */
const fs = require("node:fs");
const path = require("node:path");
const { chromium } = require("playwright");

const root = path.join(__dirname, "..");
const data = (file, type) => `data:${type};base64,${fs.readFileSync(path.join(root, file)).toString("base64")}`;
const media = fs.readdirSync(path.join(root, "out/_next/static/media")).filter((f) => f.endsWith(".woff2"));
const fonts = media.map((f) => `@font-face{font-family:f${media.indexOf(f)};src:url(${data(`out/_next/static/media/${f}`, "font/woff2")})}`).join("");
const family = media.map((_, i) => `f${i}`).join(",");
const tiger = data("public/cast/tiger.webp", "image/webp");
const sky = "radial-gradient(circle at 32% 22%,#5cc8ff,#1b7fe6 75%)";

/** The tiger saying ក. `inset` leaves room for phones that crop icons to a circle. */
const app = (round, inset = 0) => `<div style="position:absolute;inset:0;border-radius:${round}%;background:${sky};overflow:hidden">
  <img src="${tiger}" style="position:absolute;width:${84 - inset}vw;left:${1 + inset * 0.75}vw;top:${31 + inset * 0.1}vw">
  <div style="position:absolute;right:${6 + inset * 0.75}vw;top:${6 + inset * 0.75}vw;width:${42 - inset * 0.4}vw;height:${35 - inset * 0.35}vw;border-radius:46% 46% 46% 10%;background:#fff;color:#e8590c;font:700 ${36 - inset * 0.4}vw/${33 - inset * 0.33}vw ${family};text-align:center;box-shadow:0 1.500vw 3vw #0003">ក</div></div>`;
/** Too small for a tiger: the bubble alone. */
const small = `<div style="position:absolute;inset:0;border-radius:26%;background:#e8590c;color:#fff;font:700 100vw/102vw ${family};text-align:center">ក</div>`;
const share = `<div style="position:absolute;inset:0;background:#f7efe3">
  <div style="position:absolute;inset:50px;border-radius:70px;background:${sky}"></div>
  <img src="${data("public/cast/dragon.webp", "image/webp")}" style="position:absolute;height:400px;right:70px;bottom:50px">
  <img src="${tiger}" style="position:absolute;height:430px;right:330px;bottom:40px">
  <div style="position:absolute;left:115px;top:130px;color:#fff;font:700 150px/1.500 ${family}">ចេះ</div>
  <div style="position:absolute;left:120px;top:365px;color:#fff;font:700 40px/1.600 ${family}">អាន · ស្តាប់ · លេង<br>Khmer stories and<br>games that talk</div></div>`;

(async () => {
  const browser = await chromium.launch();
  const draw = async (html, width, height = width, as = { omitBackground: true }) => {
    const page = await browser.newPage({ viewport: { width, height } });
    await page.setContent(`<style>${fonts}body{margin:0}</style>${html}`);
    await page.evaluate(() => document.fonts.ready);
    const png = await page.screenshot(as);
    await page.close();
    return png;
  };
  const save = (name, png) => fs.writeFileSync(path.join(root, "public/assets", name), png);
  save("icon-192.png", await draw(app(22), 192));
  save("icon-512.png", await draw(app(22), 512));
  save("icon-maskable-512.png", await draw(app(0, 16), 512));
  save("apple-touch-icon.png", await draw(app(0), 180));
  save("favicon-48.png", await draw(small, 48));
  save("share.jpg", await draw(share, 1200, 630, { type: "jpeg", quality: 82 }));

  const sizes = [16, 32, 48];
  const images = [];
  for (const size of sizes) images.push(await draw(small, size));
  const head = Buffer.alloc(6 + 16 * sizes.length);
  head.writeUInt16LE(1, 2);
  head.writeUInt16LE(sizes.length, 4);
  let offset = head.length;
  sizes.forEach((size, i) => {
    const at = 6 + 16 * i;
    head.writeUInt8(size, at);
    head.writeUInt8(size, at + 1);
    head.writeUInt16LE(1, at + 4);
    head.writeUInt16LE(32, at + 6);
    head.writeUInt32LE(images[i].length, at + 8);
    head.writeUInt32LE(offset, at + 12);
    offset += images[i].length;
  });
  fs.writeFileSync(path.join(root, "src/app/favicon.ico"), Buffer.concat([head, ...images]));
  await browser.close();
})();
