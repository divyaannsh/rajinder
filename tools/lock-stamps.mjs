// Locks the company stamps with a password so they can ship with the website without being public.
// Reads private/stamps/stamps.json and the images it lists (that folder is git-ignored: never commit it),
// encrypts them with AES-256-GCM (key from the password via PBKDF2-SHA256) and writes public/stamps.lock.json.
// The document tools (/quotation/, /gem-spec/) unlock them in the browser with the same password.
//
// Usage: STAMP_PASSWORD='XXXX-XXXX-XXXX' node tools/lock-stamps.mjs
//        node tools/lock-stamps.mjs --new-password      (makes a new random password and prints it)
// Changing the password: run again with the new one, then deploy. Browsers already unlocked keep their copy.
import { randomInt } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { extname, join } from "node:path";

const ITER = 600_000;
const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // no 0/O, 1/I/L
const DIR = "private/stamps";
const OUT = "public/stamps.lock.json";

let password = process.env.STAMP_PASSWORD ?? "";
if (process.argv.includes("--new-password")) {
  password = Array.from({ length: 12 }, () => ALPHABET[randomInt(ALPHABET.length)]).join("").replace(/(.{4})(?!$)/g, "$1-");
}
if (!password) { console.error("Set STAMP_PASSWORD or pass --new-password"); process.exit(1); }
// typed with or without dashes/spaces, any case: same key (must match normalizePassword in src/lib/stamps.ts)
const norm = password.toUpperCase().replace(/[\s-]+/g, "");

const types = { ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg" };
const sizeOf = (buf, ext) => {
  if (ext === ".png") return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
  if (ext === ".webp" && buf.toString("ascii", 12, 16) === "VP8X") return { w: 1 + buf.readUIntLE(24, 3), h: 1 + buf.readUIntLE(27, 3) };
  if (ext === ".webp" && buf.toString("ascii", 12, 16) === "VP8L") { const b = buf.readUInt32LE(21); return { w: (b & 0x3fff) + 1, h: ((b >> 14) & 0x3fff) + 1 }; }
  throw new Error("Use PNG or WebP (with transparency) for stamps");
};
const list = JSON.parse(readFileSync(join(DIR, "stamps.json"), "utf8")).map((s) => {
  const ext = extname(s.file).toLowerCase();
  const buf = readFileSync(join(DIR, s.file));
  return { id: s.id, name: s.name, src: `data:${types[ext]};base64,${buf.toString("base64")}`, ...sizeOf(buf, ext) };
});

const { subtle } = globalThis.crypto;
const salt = crypto.getRandomValues(new Uint8Array(16));
const iv = crypto.getRandomValues(new Uint8Array(12));
const base = await subtle.importKey("raw", new TextEncoder().encode(norm), "PBKDF2", false, ["deriveKey"]);
const key = await subtle.deriveKey({ name: "PBKDF2", salt, iterations: ITER, hash: "SHA-256" }, base, { name: "AES-GCM", length: 256 }, false, ["encrypt"]);
const data = await subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(JSON.stringify(list)));
const b64 = (u) => Buffer.from(u).toString("base64");
writeFileSync(OUT, JSON.stringify({ v: 1, iter: ITER, salt: b64(salt), iv: b64(iv), data: b64(new Uint8Array(data)) }));
console.log(`${OUT}: ${list.length} stamps (${list.map((s) => `${s.name} ${s.w}×${s.h}`).join(", ")})`);
if (process.argv.includes("--new-password")) console.log(`Password: ${password}`);
