// Builds the company profile PDF from the website's own data (src/data/site.ts) and photos.
// Usage: node tools/make-company-profile.mjs        (needs Google Chrome; Node 23.6+ reads site.ts directly)
// Output: public/downloads/rajindra-company-profile.pdf
// Sample testimonials and unconfirmed clients are never included.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import sharp from "sharp";
import {
  afterSales, certificateDocs, clientNames, company, founder, gallery, govClients, heritage,
  industries, installs, labApplications, models, products, reasons, registrations, specialities, stats, welcome,
} from "../src/data/site.ts";

const ROOT = resolve(import.meta.dirname, "..");
const OUT = join(ROOT, "public/downloads/rajindra-company-profile.pdf");
const CHROME = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const SITE = "www.rajindrachiller.co.in";

// Chrome copies JPEG data into the PDF as-is but stores WebP/PNG losslessly (a 12 MB file),
// so every photo is re-encoded to a downsized JPEG first.
const jpeg = new Map();
await Promise.all(
  [...gallery.map((g) => g.src), founder.photo, ...products.map((p) => p.image), ...certificateDocs.map((c) => c.image)].map(async (p) => {
    const buf = await sharp(join(ROOT, "public", p)).flatten({ background: "#ffffff" })
      .resize({ width: 900, height: 900, fit: "inside", withoutEnlargement: true }).jpeg({ quality: 78, mozjpeg: true }).toBuffer();
    jpeg.set(p, `data:image/jpeg;base64,${buf.toString("base64")}`);
  }),
);
const img = (p) => { if (!jpeg.has(p)) throw new Error(`Image not prepared: ${p}`); return jpeg.get(p); };
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const logo = `data:image/png;base64,${readFileSync(join(ROOT, "public/images/logo.png")).toString("base64")}`;

const css = `@page{size:A4;margin:0}*{box-sizing:border-box;margin:0;padding:0}
body{font-family:"Helvetica Neue",Arial,sans-serif;color:#0a2540;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.page{width:210mm;height:296mm;overflow:hidden;padding:14mm 15mm 11mm;display:flex;flex-direction:column;page-break-after:always;position:relative}
header{display:flex;justify-content:space-between;align-items:center;padding-bottom:4mm;border-bottom:2.5px solid #234982;margin-bottom:7mm}
header img{width:44mm}header span{font-size:8.5pt;letter-spacing:.16em;text-transform:uppercase;color:#56636f;font-weight:700}
footer{margin-top:auto;padding-top:3mm;border-top:1px solid #dfe5ee;display:flex;justify-content:space-between;font-size:8pt;color:#56636f}
.kick{font-size:8.5pt;letter-spacing:.18em;text-transform:uppercase;color:#234982;font-weight:700}
h1{font-size:34pt;line-height:1.05;letter-spacing:-.02em}h2{font-size:21pt;letter-spacing:-.01em;margin:1.5mm 0 4mm}
h3{font-size:11.5pt;margin-bottom:1mm}p,li{font-size:10pt;line-height:1.5;color:#3d4a57}
.lead p+p{margin-top:2.5mm}.sec{margin-top:7mm}
.grid2{display:grid;grid-template-columns:1fr 1fr;gap:4mm 7mm}.grid3{display:grid;grid-template-columns:repeat(3,1fr);gap:4mm}
.card{border:1px solid #dfe5ee;border-radius:3mm;padding:4mm;background:#fff}.card p{font-size:9pt;line-height:1.45}
.bar{border-left:2.5px solid #234982;padding:.5mm 0 .5mm 3.5mm}.bar p{font-size:9pt}
.chips{display:flex;flex-wrap:wrap;gap:2mm}.chips span{background:#f4f7fb;border:1px solid #dfe5ee;border-radius:9mm;padding:1.3mm 3.5mm;font-size:8.8pt;font-weight:600}
table{width:100%;border-collapse:collapse;font-size:8.8pt}th,td{text-align:left;padding:1.8mm 2.5mm;border-bottom:1px solid #e6ebf2;vertical-align:top}
thead th{background:#234982;color:#fff;font-weight:600}tbody th{background:#f4f7fb;font-weight:600;width:36%}
.mono{font-family:Menlo,monospace;font-size:8.6pt}
/* cover */
.cover{padding:0;background:#0a2540;color:#fff}.cover .top{padding:16mm 16mm 0}.cover .plate{background:#fff;border-radius:3mm;padding:4mm 5mm;display:inline-block}
.cover .plate img{width:62mm;display:block}.cover .kick{color:#9fb8e6;margin-top:16mm}.cover h1{color:#fff;margin-top:3mm}
.cover .sub{color:#c9d5ea;font-size:12pt;line-height:1.5;margin-top:4mm;max-width:150mm}
.cover .hero{display:grid;grid-template-columns:1fr 1fr 1fr;gap:4mm;padding:0 16mm;margin-top:11mm}
.cover .hero img{width:100%;height:78mm;object-fit:contain;background:#fff;border-radius:3mm;padding:3mm}
.facts{display:grid;grid-template-columns:repeat(4,1fr);gap:4mm;padding:0 16mm;margin-top:9mm}
.facts div{border-top:2px solid #678fd5;padding-top:3mm}.facts b{display:block;font-size:19pt}.facts span{font-size:8.8pt;color:#c9d5ea}
.cover .addr{margin-top:auto;background:#28156e;padding:7mm 16mm;display:grid;grid-template-columns:1fr 1fr;gap:3mm 8mm;font-size:8.8pt;line-height:1.5;color:#dfe5f5}
.cover .addr b{color:#fff}
/* gallery */
.photos{display:grid;grid-template-columns:repeat(4,1fr);gap:3mm}.photos img{width:100%;height:58mm;object-fit:cover;border-radius:2.5mm;border:1px solid #dfe5ee}
.certs{display:grid;grid-template-columns:repeat(4,1fr);gap:3.5mm}.certs img{width:100%;height:40mm;object-fit:cover;object-position:top;border:1px solid #dfe5ee;border-radius:2mm}
.certs b{display:block;font-size:9pt;margin-top:1.5mm}.certs span{display:block;font-size:7.8pt;color:#56636f}
.contact{background:#f4f7fb;border-radius:3mm;padding:5mm;display:grid;grid-template-columns:1fr 1fr 1fr;gap:3mm 8mm}.contact p{font-size:9pt}`;

const TOTAL = 6;
const head = (label) => `<header><img src="${logo}" alt=""><span>Company profile · ${esc(label)}</span></header>`;
const foot = (n) => `<footer><span>${esc(registrations.firmName)} · ${esc(company.phoneDisplay)} · ${esc(company.email)} · ${SITE}</span><span>${n} / ${TOTAL}</span></footer>`;
const isoList = certificateDocs.filter((c) => c.title.startsWith("ISO")).map((c) => c.title.replace(/:\d+$/, "").replace("ISO ", ""));

const cover = `<section class="page cover">
  <div class="top">
    <span class="plate"><img src="${logo}" alt="Rajindra Air Conditioners"></span>
    <div class="kick">Company profile</div>
    <h1>${esc(registrations.firmName)}</h1>
    <p class="sub">Manufacturer of industrial and laboratory water chillers and air conditioning systems, in our own factory in Greater Noida since ${heritage.since}.</p>
  </div>
  <div class="hero">${[2, 0, 1].map((i) => `<img src="${img(gallery[i].src)}" alt="">`).join("")}</div>
  <div class="facts">
    <div><b>${heritage.since}</b><span>Established</span></div>
    <div><b>${esc(heritage.clients)}+</b><span>Clients across India</span></div>
    <div><b>${stats[0].value}${stats[0].suffix}</b><span>${esc(stats[0].label)}</span></div>
    <div><b>ISO</b><span>${isoList.join(" · ")} certified · MSME</span></div>
  </div>
  <div class="addr">
    <div><b>Factory</b><br>${esc(company.factory)}</div>
    <div><b>Office</b><br>${esc(company.office)}</div>
    <div><b>Phone</b> ${esc(company.phoneDisplay)} &nbsp; <b>Email</b> ${esc(company.email)}</div>
    <div><b>Web</b> ${SITE} &nbsp; <b>Udyam</b> ${esc(registrations.udyam)}</div>
  </div>
</section>`;

const about = `<section class="page">${head("About us")}
  <div class="kick">Who we are</div><h2>About ${esc(company.shortName)}</h2>
  <div class="lead">${welcome.map((p) => `<p>${esc(p)}</p>`).join("")}</div>
  <div class="card sec" style="display:grid;grid-template-columns:30mm 1fr;gap:5mm;align-items:center">
    <img src="${img(founder.photo)}" alt="" style="width:30mm;height:36mm;object-fit:cover;border-radius:2mm">
    <div><h3>${esc(founder.name)}</h3><p style="color:#234982;font-weight:600;font-size:9pt">${esc(founder.role)}</p><p style="margin-top:1.5mm">${esc(founder.quote)}</p></div>
  </div>
  <div class="sec"><div class="kick">Why Rajindra</div><h2>Why customers choose us</h2>
    <div class="grid2">${reasons.map((r) => `<div class="bar"><h3>${esc(r.title)}</h3><p>${esc(r.text)}</p></div>`).join("")}</div></div>
  <div class="sec"><div class="kick">Specialist in</div><div class="chips" style="margin-top:3mm">${specialities.map((s) => `<span>${esc(s)}</span>`).join("")}</div></div>
  ${foot(2)}</section>`;

const productsPage = `<section class="page">${head("Products")}
  <div class="kick">What we make</div><h2>Our products</h2>
  <div class="grid3">${products.map((p) => `<div class="card"><img src="${img(p.image)}" alt="" style="width:100%;height:38mm;object-fit:contain;margin-bottom:3mm">
    <h3>${esc(p.name)}</h3><p>${esc(p.short)}</p><p style="margin-top:2mm"><b>Application:</b> ${esc(p.application)}<br><b>Type:</b> ${esc(p.type)}</p></div>`).join("")}</div>
  <div class="sec"><div class="kick">Laboratory chillers</div><h2>Standard models</h2>
    <table><thead><tr><th>Model</th><th>Cooling capacity</th><th>Pump flow</th><th>Pump</th><th>Tank</th><th>Size (cm)</th><th>Weight</th><th>Supply</th></tr></thead>
    <tbody>${models.map((m) => `<tr><td><b>${esc(m.name)}</b></td><td>${m.capacityW.toLocaleString("en-IN")} W</td><td>${esc(m.flow)} L/min</td><td>${esc(m.pump)}</td><td>${esc(m.tank)}</td><td>${esc(m.size)}</td><td>${m.weight} kg</td><td>${esc(m.supply)}</td></tr>`).join("")}</tbody></table>
    <p style="margin-top:3mm;font-size:8.8pt">Industrial chillers are designed to each requirement: share the application and required cooling capacity for a technical offer.</p></div>
  <div class="sec"><div class="kick">Laboratory chillers are used with</div><div class="chips" style="margin-top:3mm">${labApplications.map((a) => `<span>${esc(a)}</span>`).join("")}</div></div>
  ${foot(3)}</section>`;

const photosPage = `<section class="page">${head("Our chillers")}
  <div class="kick">From our factory</div><h2>Built and tested in Greater Noida</h2>
  <div class="photos">${[3, 4, 6, 5, 7, 8, 13, 16].map((i) => `<img src="${img(gallery[i].src)}" alt="">`).join("")}</div>
  <div class="sec"><div class="kick">Industries we serve</div><h2>Where our chillers work</h2>
    <div class="grid3">${industries.map((i) => `<div class="card"><h3>${esc(i.title)}</h3><p>${esc(i.text)}</p></div>`).join("")}</div></div>
  ${foot(4)}</section>`;

const names = [...new Set(clientNames.map((c) => c.name))];
const clientsPage = `<section class="page">${head("Clients")}
  <div class="kick">Organisations we have supplied to</div><h2>Government, defence &amp; research</h2>
  <div class="grid3">${govClients.map((g) => `<div class="card"><h3>${esc(g.abbr)}</h3><p>${esc(g.name)}<br><span style="color:#8a94a8">${esc(g.parent)}</span></p></div>`).join("")}</div>
  <div class="sec"><div class="kick">Our valued clients</div><div class="chips" style="margin-top:3mm">${names.map((n) => `<span>${esc(n)}</span>`).join("")}</div></div>
  <div class="sec"><div class="kick">Selected installations</div>
    <table style="margin-top:3mm"><thead><tr><th>Organisation</th><th>Place</th><th>Chiller used for</th></tr></thead>
    <tbody>${[...new Map(installs.map((i) => [i.org.split(",")[0], i])).values()].slice(0, 12).map((i) => `<tr><td>${esc(i.org)}</td><td>${esc(i.place)}</td><td>${esc(i.use)}</td></tr>`).join("")}</tbody></table>
    <p style="margin-top:2mm;font-size:8.5pt">${installs.length}+ reference installations across India. Full list on request.</p></div>
  ${foot(5)}</section>`;

const regRows = [
  ["Name of firm", registrations.firmName],
  ["Udyam (MSME) registration", `${registrations.udyam} · Micro enterprise, manufacturing`],
  ...registrations.gstin.map((g) => [`GSTIN (${g.state})`, g.value]),
  ["GeM seller ID", registrations.gemSellerId],
];
const certsPage = `<section class="page">${head("Certifications & contact")}
  <div class="kick">Certified manufacturer</div><h2>Certifications &amp; registrations</h2>
  <div class="certs">${certificateDocs.map((c) => `<div><img src="${img(c.image)}" alt=""><b>${esc(c.title)}</b><span class="mono">${esc(c.number)}</span><span>${esc(c.meta)}</span></div>`).join("")}</div>
  <p style="margin-top:2.5mm;font-size:8.5pt">ISO certificates issued by ${esc(registrations.isoBody)}; verify at ${esc(registrations.isoVerify.replace("https://", ""))}.</p>
  <table style="margin-top:4mm"><tbody>${regRows.map(([k, v]) => `<tr><th>${esc(k)}</th><td class="mono">${esc(v)}</td></tr>`).join("")}</tbody></table>
  <div class="sec"><div class="kick">After-sales support</div>
    <div class="grid3" style="margin-top:3mm">${afterSales.map((a) => `<div class="bar"><h3>${esc(a.title)}</h3><p>${esc(a.text)}</p></div>`).join("")}</div></div>
  <div class="sec contact">
    <p><b>Phone (24 hours)</b><br>${esc(company.phoneDisplay)}</p><p><b>Email</b><br>${esc(company.email)}</p>
    <p><b>Factory</b><br>${esc(company.factory)}</p><p><b>Office</b><br>${esc(company.office)}</p>
    <p><b>Hours</b><br>${esc(company.hours)}</p><p><b>Website</b><br>${SITE}</p>
  </div>
  ${foot(6)}</section>`;

const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${esc(registrations.firmName)} — Company profile</title><style>${css}</style></head>
<body>${cover}${about}${productsPage}${photosPage}${clientsPage}${certsPage}</body></html>`;

const tmp = mkdtempSync(join(tmpdir(), "rc-profile-"));
const file = join(tmp, "profile.html");
writeFileSync(file, html);
if (process.argv.includes("--html")) { writeFileSync(join(ROOT, "profile-preview.html"), html); }
execFileSync(CHROME, ["--headless=new", "--disable-gpu", `--user-data-dir=${join(tmp, "prof")}`, "--no-pdf-header-footer",
  "--virtual-time-budget=4000", `--print-to-pdf=${OUT}`, `file://${file}`], { stdio: "ignore" });
console.log(`${OUT}  ${(statSync(OUT).size / 1024).toFixed(0)} KB`);
