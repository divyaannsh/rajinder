// Builds one-page A4 spec sheets for each chiller model, plus one PDF with all of them.
// Usage: node tools/make-spec-sheets.mjs        (needs Google Chrome installed)
// Output: public/downloads/spec-<model>.pdf and public/downloads/rajindra-spec-sheets.pdf
// Values come from the company brochure (models in src/data/site.ts, copied below).
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "..");
const OUT = join(ROOT, "public/downloads");
const CHROME = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
mkdirSync(OUT, { recursive: true });

const models = [
  { name: "1.0-T", capacityW: 3500, flow: "3.5", pump: "Gun metal", tank: "25 L", size: "26 × 24 × 30", weight: 50, supply: "230 V, 50/60 Hz" },
  { name: "2.0-T", capacityW: 7034, flow: "6", pump: "Gun metal / SS", tank: "35 L", size: "30 × 36 × 40", weight: 100, supply: "440 V, 50/60 Hz" },
  { name: "3.0-T", capacityW: 10551, flow: "8", pump: "Gun metal / SS", tank: "50 L", size: "87 × 81 × 84", weight: 150, supply: "440 V, 50/60 Hz" },
  { name: "RAC 5.0-T", capacityW: 16000, flow: "76", pump: "Centrifugal", tank: "40 L", size: "90 × 90 × 125", weight: 350, supply: "440 V, 50/60 Hz" },
  { name: "10.0-T", capacityW: 35169, flow: "30", pump: "Gun metal / SS", tank: "100 L", size: "—", weight: 450, supply: "440 V, 50/60 Hz" },
];
const slug = (m) => m.toLowerCase().replace(/[^a-z0-9.]+/g, "-").replace(/-+$/, "");

const tmp = mkdtempSync(join(tmpdir(), "rc-spec-"));
const img = (p, type) => `data:${type};base64,` + readFileSync(join(ROOT, "public/images", p)).toString("base64");
const logo = img("logo.png", "image/png");
const photoFile = join(tmp, "photo.png");
// Chrome renders webp fine; embed directly.
const photo = img("lab-chiller.webp", "image/webp");
const photo2 = img("multi-compressor.webp", "image/webp");

const features = [
  ["Accurate temperature", "PID control holds the set point; stability ±1 °C."],
  ["High energy efficiency", "Hot gas bypass avoids cycling the compressor on and off."],
  ["High quality components", "Every part passes strict quality control, for long life in 24/7 use."],
  ["Lower operating cost", "Recirculating design saves tap water in the laboratory."],
];
const apps = "XRD · XRF · ICP-MS · ICP-OES · AAS-GF · Electron microscopy · Laser · Sputtering · Magnet · Rotary evaporation · Distillation · Injection moulding";

function sheet(m) {
  const rows = [
    ["Cooling capacity", `${m.capacityW.toLocaleString("en-IN")} W  (${(m.capacityW / 1000).toFixed(1)} kW)`],
    ["Temperature range", "+15 °C"], ["Temperature stability", "±1 °C"], ["Temperature control", "Digital"],
    ["Pump flow", `${m.flow} L/min`], ["Pump type", m.pump], ["Tank capacity", m.tank],
    ["Dimensions (cm)", m.size], ["Weight", `${m.weight} kg`], ["Power supply", m.supply],
  ];
  return `<section class="page">
  <header><img class="logo" src="${logo}" alt=""><div class="hd"><span>Recirculating water chiller</span><b>Specification sheet</b></div></header>
  <div class="hero">
    <div><p class="kick">Model</p><h1>${m.name}</h1><p class="big">${(m.capacityW / 1000).toFixed(1)} kW cooling · ±1 °C stability</p>
      <p class="lead">For analytical, medical and industrial instruments that need accurate, constant cooling.</p></div>
    <img class="photo" src="${m.capacityW > 20000 ? photo2 : photo}" alt="">
  </div>
  <table>${rows.map(([k, v]) => `<tr><th>${k}</th><td>${v}</td></tr>`).join("")}</table>
  <div class="feat">${features.map(([t, d]) => `<div><b>${t}</b><span>${d}</span></div>`).join("")}</div>
  <p class="apps"><b>Applications</b> ${apps}</p>
  <footer>
    <div><b>Rajindra Air Conditioner</b> · Manufacturer since 1997 · CE · UKCA · ISO 9001 · MSME</div>
    <div>Works: Plot 487, Udyog Kendra-II, Ecotech-III, Greater Noida, U.P. · Office: F-45, B.K. Dutt Colony, Jor Bagh, New Delhi</div>
    <div>+91-92666 63822 · info@rajindrachiller.co.in</div>
    <div class="fine">Specifications as published in the company brochure; subject to change without notice. Custom capacities built to order.</div>
  </footer>
</section>`;
}

const css = `@page{size:A4;margin:0}*{box-sizing:border-box;margin:0}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{font-family:"Helvetica Neue",Arial,sans-serif;color:#0a1a3f}
.page{width:210mm;height:296mm;overflow:hidden;padding:13mm 15mm 10mm;display:flex;flex-direction:column;page-break-after:always;position:relative}
.page:last-child{page-break-after:auto}
header{display:flex;justify-content:space-between;align-items:center;padding-bottom:6mm;border-bottom:2.5px solid #00a6d6}
.logo{width:54mm}.hd{text-align:right;font-size:10pt;color:#5b6780}.hd b{display:block;color:#0a1a3f;font-size:12pt}
.hero{display:grid;grid-template-columns:1fr 62mm;gap:8mm;align-items:center;margin-top:8mm}
.kick{font-size:9pt;letter-spacing:.18em;text-transform:uppercase;color:#00a6d6;font-weight:700}
h1{font-size:44pt;line-height:1;letter-spacing:-.02em;margin-top:2mm}
.big{font-size:14pt;font-weight:700;margin-top:3mm}.lead{font-size:10.5pt;color:#4a5670;margin-top:3mm;line-height:1.45}
.photo{width:58mm;height:62mm;object-fit:contain;border:1px solid #d9e1ee;border-radius:3mm;padding:3mm;background:#fff}
table{width:100%;border-collapse:collapse;margin-top:6mm;font-size:10.5pt}
th,td{text-align:left;padding:2.1mm 4mm;border-bottom:1px solid #e3e8f1}th{width:45%;font-weight:600;color:#4a5670;background:#f3f6fb}
td{font-family:Menlo,monospace;font-size:10pt}
.feat{display:grid;grid-template-columns:1fr 1fr;gap:3.5mm;margin-top:6mm}
.feat div{border-left:2.5px solid #00a6d6;padding:1mm 0 1mm 4mm;font-size:9.5pt;line-height:1.4}.feat b{display:block;font-size:10.5pt}
.feat span{color:#4a5670}
.apps{margin-top:6mm;font-size:9.5pt;line-height:1.5;color:#4a5670}.apps b{color:#0a1a3f;margin-right:2mm}
footer{margin-top:auto;padding-top:4mm;border-top:1px solid #d9e1ee;font-size:8.5pt;line-height:1.6;color:#4a5670}
footer b{color:#0a1a3f}.fine{margin-top:2mm;font-size:7.5pt;color:#8a94a8}`;

function print(html, out) {
  const f = join(tmp, "s.html");
  writeFileSync(f, `<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body>${html}</body></html>`);
  execFileSync(CHROME, ["--headless=new", "--disable-gpu", `--user-data-dir=${join(tmp, "prof")}`, "--no-pdf-header-footer",
    "--virtual-time-budget=4000", `--print-to-pdf=${out}`, `file://${f}`], { stdio: "ignore" });
  console.log("wrote", out);
}

for (const m of models) print(sheet(m), join(OUT, `spec-${slug(m.name)}.pdf`));
print(models.map(sheet).join(""), join(OUT, "rajindra-spec-sheets.pdf"));
