// Makes the smaller copies of every image in public/images that next/image asks for, so each
// screen downloads a file close to the size it shows (a phone a small one, a retina laptop a 2x one).
//
//   public/images/gallery/chiller-01.webp  ->  public/_img/images/gallery/chiller-01-640.webp, -828, ...
//
// It also writes src/lib/image-widths.json (image path -> widths made), which src/lib/image-loader.ts
// reads to pick the right copy. Never enlarges: the largest copy is the original's own width.
// Runs before `npm run dev` and `npm run build`; only redoes files whose original changed.
//
//   node tools/make-image-sizes.mjs
import sharp from "sharp";
import { mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const PUBLIC = join(ROOT, "public");
const SRC_DIR = join(PUBLIC, "images");
const OUT_DIR = join(PUBLIC, "_img");
const MANIFEST = join(ROOT, "src", "lib", "image-widths.json");

// Widths to make (the loader picks the smallest one at least as wide as the browser asks for).
const WIDTHS = [64, 128, 256, 384, 480, 640, 828, 1080, 1280, 1600, 1920, 2560];

const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
  e.isDirectory() ? walk(join(dir, e.name)) : /\.(webp|png|jpe?g)$/i.test(e.name) ? [join(dir, e.name)] : []);

const manifest = {};
const expected = new Set();
const jobs = [];

for (const file of walk(SRC_DIR).sort()) {
  const url = "/" + relative(PUBLIC, file).split(sep).join("/");      // /images/gallery/chiller-01.webp
  const { width } = await sharp(file).metadata();
  const widths = [...WIDTHS.filter((w) => w < width), width];
  manifest[url] = widths;
  const srcTime = statSync(file).mtimeMs;
  const isGraphic = /\.png$/i.test(file);                              // logos and seals: keep edges crisp
  for (const w of widths) {
    const out = join(OUT_DIR, relative(PUBLIC, file).replace(/\.[^.]+$/, "") + `-${w}.webp`);
    expected.add(out);
    let fresh = false;
    try { fresh = statSync(out).mtimeMs >= srcTime; } catch {}
    if (fresh) continue;
    jobs.push(async () => {
      mkdirSync(dirname(out), { recursive: true });
      await sharp(file)
        .resize({ width: w, withoutEnlargement: true })
        .webp(isGraphic ? { quality: 90, alphaQuality: 100, effort: 5 } : { quality: 82, smartSubsample: true, effort: 5 })
        .toFile(out);
    });
  }
}

// a few at a time
let made = 0;
await Promise.all(Array.from({ length: 6 }, async () => {
  while (jobs.length) { await jobs.shift()(); made++; }
}));

// remove copies of images that were deleted or resized
let removed = 0;
const prune = (dir) => {
  let entries;
  try { entries = readdirSync(dir, { withFileTypes: true }); } catch { return; }
  for (const e of entries) {
    const p = join(dir, e.name);
    if (e.isDirectory()) { prune(p); if (!readdirSync(p).length) rmSync(p, { recursive: true }); }
    else if (!expected.has(p)) { rmSync(p); removed++; }
  }
};
prune(OUT_DIR);

writeFileSync(MANIFEST, JSON.stringify(manifest, null, 1) + "\n");
console.log(`images: ${Object.keys(manifest).length} originals, ${made} sizes made, ${expected.size - made} up to date${removed ? `, ${removed} removed` : ""}`);
