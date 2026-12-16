// Renders the "Supplied to government, defence & research" graphic as PNG in two sizes.
// Usage: node tools/make-clients-image.mjs        (needs Google Chrome installed)
// Output: public/images/clients-government-1600x1000.png and -1080x1080.png
// Names and generic icons only: no official logos or State Emblem.
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Atom, FlaskConical, GraduationCap, Landmark, Plane, Rocket } from "lucide-react";

const ROOT = resolve(import.meta.dirname, "..");
const CHROME = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

// Same list as src/data/site.ts (govClients).
const clients = [
  [Atom, "BARC", "Bhabha Atomic Research Centre", "Department of Atomic Energy"],
  [Rocket, "DRDO", "Defence Research & Development Organisation", "Ministry of Defence"],
  [Plane, "IAF", "Indian Air Force", "Ministry of Defence"],
  [GraduationCap, "IITs", "Indian Institutes of Technology", "Ministry of Education"],
  [FlaskConical, "R&D", "Government research & development laboratories", "Central research establishments"],
  [Landmark, "MHA", "Ministry of Home Affairs", "Government of India"],
];

const svg = (Icon) => renderToStaticMarkup(createElement(Icon, { size: 34, strokeWidth: 1.6, color: "#38bdf8" }));
const logo = "data:image/png;base64," + readFileSync(join(ROOT, "public/images/logo-white.png")).toString("base64");

function html(w, h, cols) {
  const square = w === h;
  const cards = clients.map(([I, abbr, name, parent]) => `
    <div class="card"><div class="ic">${svg(I)}</div>
      <div><div class="ab">${abbr}</div><div class="nm">${name}</div><div class="pa">${parent}</div></div></div>`).join("");
  return `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600&family=Sora:wght@600;700;800&display=swap" rel="stylesheet">
<style>
*{box-sizing:border-box;margin:0}
html,body{width:${w}px;height:${h}px;overflow:hidden}
body{font-family:"Plus Jakarta Sans",sans-serif;color:#fff;background:#07112b;position:relative;padding:${square ? 64 : 72}px ${square ? 64 : 84}px}
body:before{content:"";position:absolute;inset:0;background-image:linear-gradient(to right,rgba(255,255,255,.05) 1px,transparent 1px),linear-gradient(to bottom,rgba(255,255,255,.05) 1px,transparent 1px);background-size:56px 56px}
body:after{content:"";position:absolute;inset:0;background:radial-gradient(55% 60% at 85% 10%,rgba(31,79,216,.6),transparent 65%),radial-gradient(40% 50% at 0% 100%,rgba(56,189,248,.18),transparent 60%)}
.wrap{position:relative;z-index:1;height:100%;display:flex;flex-direction:column}
.top{display:flex;justify-content:space-between;align-items:center}
.top img{width:${square ? 230 : 250}px}
.pill{font-size:15px;font-weight:600;letter-spacing:.16em;text-transform:uppercase;color:#38bdf8;border:1px solid rgba(255,255,255,.18);border-radius:999px;padding:9px 18px}
h1{font-family:Sora,sans-serif;font-weight:800;letter-spacing:-.02em;line-height:1.04;font-size:${square ? 62 : 66}px;margin-top:${square ? 46 : 44}px}
h1 span{background:linear-gradient(90deg,#38bdf8,#7aa2ff);-webkit-background-clip:text;color:transparent}
.sub{margin-top:14px;font-size:21px;color:rgba(255,255,255,.7)}
.grid{display:grid;grid-template-columns:repeat(${cols},1fr);gap:18px;margin-top:${square ? 40 : 44}px}
.card{display:flex;gap:18px;align-items:center;padding:${square ? "20px 20px" : "22px 24px"};border-radius:24px;border:1px solid rgba(255,255,255,.12);background:linear-gradient(160deg,rgba(255,255,255,.08),rgba(255,255,255,.02))}
.ic{flex:none;display:grid;place-items:center;width:${square ? 64 : 68}px;height:${square ? 64 : 68}px;border-radius:18px;background:rgba(56,189,248,.12)}
.ab{font-family:Sora,sans-serif;font-weight:800;font-size:${square ? 28 : 30}px;line-height:1}
.nm{margin-top:7px;font-weight:600;font-size:${square ? 16 : 17}px;line-height:1.3}
.pa{margin-top:3px;font-size:14px;color:rgba(255,255,255,.55)}
.foot{margin-top:auto;display:flex;justify-content:space-between;align-items:flex-end;gap:24px;padding-top:24px;border-top:1px solid rgba(255,255,255,.14)}
.foot b{font-family:Sora,sans-serif;font-size:${square ? 22 : 24}px}
.foot p{font-size:16px;color:rgba(255,255,255,.65);margin-top:6px}
.cert{font-size:15px;font-weight:600;letter-spacing:.08em;color:#38bdf8;text-align:right;white-space:nowrap}
</style></head><body><div class="wrap">
<div class="top"><img src="${logo}" alt=""><span class="pill">Government · Defence · Research</span></div>
<h1>Supplied to India's<br><span>most demanding institutions</span></h1>
<p class="sub">Industrial water chillers &amp; air conditioning systems, manufactured in Greater Noida.</p>
<div class="grid">${cards}</div>
<div class="foot"><div><b>+91-92666 63822</b><p>sales@rajindraairconditioners.com · rajindraairconditioners.com</p></div>
<div class="cert">CE · UKCA · ISO 9001:2015<br>MSME registered manufacturer</div></div>
</div></body></html>`;
}

const tmp = mkdtempSync(join(tmpdir(), "rc-img-"));
for (const [w, h, cols] of [[1600, 1000, 3], [1080, 1080, 2]]) {
  const file = join(tmp, `${w}x${h}.html`);
  writeFileSync(file, html(w, h, cols));
  const out = join(ROOT, `public/images/clients-government-${w}x${h}.png`);
  execFileSync(CHROME, ["--headless=new", "--disable-gpu", "--hide-scrollbars", `--user-data-dir=${join(tmp, "prof")}`,
    "--virtual-time-budget=8000", `--window-size=${w},${h}`, `--screenshot=${out}`, `file://${file}`], { stdio: "ignore" });
  console.log("wrote", out);
}
