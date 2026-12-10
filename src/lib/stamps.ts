// Company stamps and signatures for the document tools (/gem-spec/ and /quotation/).
// They are kept ONLY in the browser that uploaded them (localStorage), never in the website's code:
// the site and its GitHub repository are public, and a stamp or signature published there could be copied.

export type Stamp = { id: string; name: string; src: string; w: number; h: number };

const KEY = "rajindra-stamps";
export const NO_STAMP = "none";
export const DEFAULT_STAMP_MM = 30; // printed height

export function loadStamps(): Stamp[] {
  try { return JSON.parse(localStorage.getItem(KEY) ?? "[]"); } catch { return []; }
}
export function saveStamps(list: Stamp[]) {
  localStorage.setItem(KEY, JSON.stringify(list));
}
// The stamp a document uses: its own choice, else the first one saved. NO_STAMP prints none.
export const pickStamp = (list: Stamp[], id?: string) => (id === NO_STAMP ? undefined : list.find((s) => s.id === id) ?? list[0]);

/* ───────── cleaning a photo of a stamp ─────────
   A phone photo of a stamp on paper becomes ink on a transparent background:
   1. the paper's colour is measured in a 6×6 grid (so uneven light does not matter),
   2. each pixel is divided by the paper colour there and turned to ink colour + transparency,
   3. stray marks and specks away from the stamp are dropped and the image is cropped to the stamp.
   An image that already has a transparent background is only cropped. */

export async function cleanStamp(file: Blob): Promise<Omit<Stamp, "id" | "name">> {
  const bmp = await createImageBitmap(file);
  const k = Math.min(1, 1200 / Math.max(bmp.width, bmp.height));
  const W = Math.max(1, Math.round(bmp.width * k)), H = Math.max(1, Math.round(bmp.height * k));
  const cv = document.createElement("canvas");
  cv.width = W; cv.height = H;
  const cx = cv.getContext("2d", { willReadFrequently: true })!;
  cx.drawImage(bmp, 0, 0, W, H);
  bmp.close();
  const img = cx.getImageData(0, 0, W, H);
  if (!clearEdges(img)) removePaper(img);
  const box = keepStamp(img);
  cx.putImageData(img, 0, 0);

  const s = Math.min(1, 800 / Math.max(box.w, box.h));
  const out = document.createElement("canvas");
  out.width = Math.round(box.w * s); out.height = Math.round(box.h * s);
  const ox = out.getContext("2d")!;
  ox.imageSmoothingQuality = "high";
  ox.drawImage(cv, box.x, box.y, box.w, box.h, 0, 0, out.width, out.height);
  return { src: out.toDataURL("image/png"), w: out.width, h: out.height };
}

function clearEdges({ data, width: W, height: H }: ImageData) {
  let clear = 0, n = 0;
  const at = (x: number, y: number) => { n++; if (data[(y * W + x) * 4 + 3] < 128) clear++; };
  for (let x = 0; x < W; x += 2) { at(x, 0); at(x, H - 1); }
  for (let y = 0; y < H; y += 2) { at(0, y); at(W - 1, y); }
  return clear / n > 0.3;
}

function removePaper({ data, width: W, height: H }: ImageData) {
  const G = 6;
  const paper: number[][] = [];
  for (let gy = 0; gy < G; gy++) {
    for (let gx = 0; gx < G; gx++) {
      const x0 = Math.floor((gx * W) / G), x1 = Math.floor(((gx + 1) * W) / G);
      const y0 = Math.floor((gy * H) / G), y1 = Math.floor(((gy + 1) * H) / G);
      const px: number[][] = [];
      for (let y = y0; y < y1; y += 2) for (let x = x0; x < x1; x += 2) {
        const i = (y * W + x) * 4;
        px.push([data[i], data[i + 1], data[i + 2], data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114]);
      }
      px.sort((a, b) => b[3] - a[3]);
      // the brighter pixels are paper; skip the very brightest (glare)
      const pick = px.slice(Math.floor(px.length * 0.03), Math.max(Math.floor(px.length * 0.3), Math.floor(px.length * 0.03) + 1));
      paper.push([0, 1, 2].map((c) => Math.max(1, pick.reduce((s, p) => s + p[c], 0) / pick.length)));
    }
  }
  const cellW = W / G, cellH = H / G;
  const dist = new Float32Array(W * H); // 0 = paper, 1 = darkest ink
  for (let y = 0; y < H; y++) {
    const fy = Math.min(G - 1, Math.max(0, y / cellH - 0.5));
    const y0 = Math.floor(fy), y1 = Math.min(G - 1, y0 + 1), ty = fy - y0;
    for (let x = 0; x < W; x++) {
      const fx = Math.min(G - 1, Math.max(0, x / cellW - 0.5));
      const x0 = Math.floor(fx), x1 = Math.min(G - 1, x0 + 1), tx = fx - x0;
      const i = (y * W + x) * 4;
      const wb = [0, 1, 2].map((c) => {
        const p = (paper[y0 * G + x0][c] * (1 - tx) + paper[y0 * G + x1][c] * tx) * (1 - ty) + (paper[y1 * G + x0][c] * (1 - tx) + paper[y1 * G + x1][c] * tx) * ty;
        return Math.min(1, data[i + c] / p);
      });
      const a0 = 1 - Math.min(...wb); // how far from paper white
      dist[y * W + x] = a0;
      // the ink's own colour, a little deeper
      if (a0 > 0.02) for (let c = 0; c < 3; c++) data[i + c] = Math.round(Math.max(0, 1 - (1 - wb[c]) / a0) * 255 * 0.82);
    }
  }
  // soften the paper's grain (3×3 average) before deciding what is ink
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let sum = 0, n = 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const xx = x + dx, yy = y + dy;
      if (xx >= 0 && yy >= 0 && xx < W && yy < H) { sum += dist[yy * W + xx]; n++; }
    }
    const a0 = (sum / n + dist[y * W + x]) / 2;
    data[(y * W + x) * 4 + 3] = Math.round(Math.min(1, Math.max(0, (a0 - 0.14) / 0.36)) * 255);
  }
}

// Groups the ink into blobs, keeps the stamp (and a signature beside it) and drops stray marks.
function keepStamp(img: ImageData) {
  const { data, width: W, height: H } = img;
  const B = Math.max(2, Math.round(Math.max(W, H) / 300)); // block size in px
  const bw = Math.ceil(W / B), bh = Math.ceil(H / B);
  const mass = new Float32Array(bw * bh);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) mass[Math.floor(y / B) * bw + Math.floor(x / B)] += data[(y * W + x) * 4 + 3] / 255;
  const ink = mass.map((m) => (m > 0.15 * B * B ? 1 : 0));
  // join letters to the rings around them
  const R = Math.max(1, Math.round((0.015 * Math.max(W, H)) / B));
  const tmp = new Uint8Array(bw * bh), near = new Uint8Array(bw * bh);
  for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) {
    let v = 0;
    for (let d = -R; d <= R && !v; d++) { const xx = x + d; if (xx >= 0 && xx < bw && ink[y * bw + xx]) v = 1; }
    tmp[y * bw + x] = v;
  }
  for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) {
    let v = 0;
    for (let d = -R; d <= R && !v; d++) { const yy = y + d; if (yy >= 0 && yy < bh && tmp[yy * bw + x]) v = 1; }
    near[y * bw + x] = v;
  }
  // label the blobs
  const label = new Int32Array(bw * bh).fill(-1);
  const blobs: { mass: number; x0: number; y0: number; x1: number; y1: number }[] = [];
  for (let s = 0; s < bw * bh; s++) {
    if (!near[s] || label[s] >= 0) continue;
    const b = { mass: 0, x0: Infinity, y0: Infinity, x1: -1, y1: -1 };
    const stack = [s];
    label[s] = blobs.length;
    while (stack.length) {
      const c = stack.pop()!, cx = c % bw, cy = (c - cx) / bw;
      b.mass += mass[c];
      if (ink[c]) { b.x0 = Math.min(b.x0, cx); b.y0 = Math.min(b.y0, cy); b.x1 = Math.max(b.x1, cx); b.y1 = Math.max(b.y1, cy); }
      for (const n of [cx > 0 ? c - 1 : -1, cx < bw - 1 ? c + 1 : -1, cy > 0 ? c - bw : -1, cy < bh - 1 ? c + bw : -1]) {
        if (n >= 0 && near[n] && label[n] < 0) { label[n] = blobs.length; stack.push(n); }
      }
    }
    blobs.push(b);
  }
  if (!blobs.length) return { x: 0, y: 0, w: W, h: H };
  const total = blobs.reduce((s, b) => s + b.mass, 0);
  const keep = new Set<number>([blobs.reduce((best, b, i) => (b.mass > blobs[best].mass ? i : best), 0)]);
  blobs.forEach((b, i) => { if (b.mass >= total * 0.03 && b.x1 >= 0) keep.add(i); });
  let x0 = Infinity, y0 = Infinity, x1 = -1, y1 = -1;
  keep.forEach((i) => { const b = blobs[i]; x0 = Math.min(x0, b.x0); y0 = Math.min(y0, b.y0); x1 = Math.max(x1, b.x1); y1 = Math.max(y1, b.y1); });
  // clear everything else
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const l = label[Math.floor(y / B) * bw + Math.floor(x / B)];
    if (l < 0 || !keep.has(l)) data[(y * W + x) * 4 + 3] = 0;
  }
  if (x1 < 0) return { x: 0, y: 0, w: W, h: H };
  const pad = Math.round(Math.max(x1 - x0 + 1, y1 - y0 + 1) * B * 0.04);
  const px0 = Math.max(0, x0 * B - pad), py0 = Math.max(0, y0 * B - pad);
  const px1 = Math.min(W, (x1 + 1) * B + pad), py1 = Math.min(H, (y1 + 1) * B + pad);
  return { x: px0, y: py0, w: px1 - px0, h: py1 - py0 };
}

/* ───────── the company's own stamps, locked ─────────
   public/stamps.lock.json holds the company stamps encrypted (AES-256-GCM, key from a password via
   PBKDF2-SHA256; made by tools/lock-stamps.mjs). The file is public but useless without the password.
   Unlocked once on a computer, the stamps are kept in that browser like an uploaded stamp. */

export const COMPANY_PREFIX = "co-";
export const normalizePassword = (p: string) => p.toUpperCase().replace(/[\s-]+/g, "");

export async function unlockCompanyStamps(password: string): Promise<Stamp[]> {
  const res = await fetch("/stamps.lock.json", { cache: "no-store" });
  if (!res.ok) throw new Error("missing");
  const lock: { iter: number; salt: string; iv: string; data: string } = await res.json();
  const bytes = (b64: string) => Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
  const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(normalizePassword(password)), "PBKDF2", false, ["deriveKey"]);
  const key = await crypto.subtle.deriveKey({ name: "PBKDF2", salt: bytes(lock.salt), iterations: lock.iter, hash: "SHA-256" }, base, { name: "AES-GCM", length: 256 }, false, ["decrypt"]);
  try {
    const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: bytes(lock.iv) }, key, bytes(lock.data));
    return JSON.parse(new TextDecoder().decode(plain));
  } catch {
    throw new Error("wrong-password");
  }
}
