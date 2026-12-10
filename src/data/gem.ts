// Data for the GeM spec sheet maker (/gem-spec/, an unlisted page for the company's own use).
// Default fields and wording are the ones Rajindra uses in its GeM catalogue
// ("4. Product specification" on admin-mkp.gem.gov.in, Dec 2026). Every value can be edited on the page.
import { models, type Model } from "./site";

export type GemRow = {
  id: string;
  section: string;
  label: string;
  required: string; // the tender's requirement, as written in the bid
  offered: string; // what Rajindra offers
  compliance: string; // "Complies" | "Deviation" | "Not applicable" | ""
  key?: string; // rows filled from the model's data; refreshed when the model changes
  check?: boolean; // added from a tender with the offer copied from it: the company confirms it
};

export type GemSheet = {
  model: string;
  productName: string;
  bidNo: string;
  buyer: string;
  date: string; // yyyy-mm-dd
  showTender: boolean;
  rows: GemRow[];
  stampId?: string; // stamp kept in this browser (src/lib/stamps.ts); unset = the first one
  stampMm?: number;
};

export const SECTIONS = {
  tech: "Technical parameters",
  features: "Features and Parameters",
  service: "Service, Warranty, Installation and Commissioning",
  cert: "Certification / Test Report",
} as const;

export const COMPLIANCE = ["Complies", "Deviation", "Not applicable"] as const;

let n = 0;
export const rowId = () => `r${Date.now().toString(36)}${(n++).toString(36)}${Math.random().toString(36).slice(2, 6)}`;

const tons = (m: Model) => parseFloat(m.name.replace(/[^\d.]/g, ""));

// Values that come from the model's data. Empty when the company has not given the value yet.
export function modelValue(m: Model, key: string): string {
  switch (key) {
    case "capacity": return `${m.capacityW.toLocaleString("en-IN")} W (${tons(m).toFixed(1)} TR)`;
    case "stability": return "±1 °C";
    case "flow": return m.flow ? `${m.flow} L/min` : "";
    case "pump": return m.pump ?? "";
    case "tank": return m.tank ?? "";
    case "weight": return m.weight ?? "";
    case "power":
      if (m.supply?.startsWith("230")) return "230V ±10%, Single Phase AC";
      if (m.supply?.startsWith("440")) return "440V ±10%, Three Phase AC";
      return "";
    default: return "";
  }
}

const row = (section: string, label: string, offered: string, key?: string): GemRow =>
  ({ id: rowId(), section, label, required: "", offered, compliance: "", key });

export function defaultRows(m: Model): GemRow[] {
  const v = (k: string) => modelValue(m, k);
  return [
    row(SECTIONS.tech, "Cooling capacity", v("capacity"), "capacity"),
    row(SECTIONS.tech, "Temperature stability", v("stability"), "stability"),
    row(SECTIONS.tech, "Pump flow", v("flow"), "flow"),
    row(SECTIONS.tech, "Pump type", v("pump"), "pump"),
    row(SECTIONS.tech, "Tank capacity", v("tank"), "tank"),
    row(SECTIONS.tech, "Weight", v("weight"), "weight"),
    row(SECTIONS.features, "Temperature Controller", "Microprocessor Based"),
    row(SECTIONS.features, "Display Type", "LCD / LED"),
    row(SECTIONS.features, "Device used for Water Circulation", "Suitable Pump"),
    row(SECTIONS.features, "Noise level, dB (max)", "≤ 65 dB"),
    row(SECTIONS.features, "Power Supply", v("power"), "power"),
    row(SECTIONS.service, "Training And Demonstration", "The installation and demonstration of the machine at the consignee place shall be carried out as part of installation and commissioning"),
    row(SECTIONS.service, "Warranty", "Minimum 1 year from the date of satisfactory commissioning of the equipment"),
    row(SECTIONS.service, "Post Warranty Support", "Agree to provide all supports and spares etc including CMC / AMC as per independent contract if placed by the buyer for 7 years from the date of commissioning"),
    row(SECTIONS.cert, "Type of lab which carried out Test of Complete Product to prove the conformity of product as per specification", "OEM/NABL Accredited Lab/ ILAC Accredited Lab"),
  ];
}

export const today = () => new Date().toISOString().slice(0, 10);

export function newSheet(modelName = "1.0-T"): GemSheet {
  const m = models.find((x) => x.name === modelName) ?? models[0];
  return { model: m.name, productName: "Laboratory Recirculating Water Chiller", bidNo: "", buyer: "", date: today(), showTender: true, rows: defaultRows(m) };
}

/* ───────── Reading a tender's specification ─────────
   Accepts text copied from a GeM bid document or typed by hand, one parameter per line:
   "Parameter<TAB>Value", "Parameter    Value" (2+ spaces) or "Parameter : Value".
   With three or more cells (Specification | Values | Bid requirement) the last cell is used.
   A line with no separator starts a new section. */

export type TenderLine = { section?: string; label: string; value: string };

const HEADER = /^(s\.?\s*no\.?|sl\.?\s*no\.?|specifications?|parameters?|values?|bid requirement.*|allowed values?)$/i;

export function parseTender(text: string): TenderLine[] {
  const out: TenderLine[] = [];
  let section: string | undefined;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;
    let cells = raw.split("\t").map((s) => s.trim()).filter(Boolean);
    if (cells.length < 2) cells = line.split(/\s{2,}/).map((s) => s.trim()).filter(Boolean);
    if (cells.length < 2) {
      const i = line.indexOf(":");
      if (i > 0 && i < line.length - 1) cells = [line.slice(0, i).trim(), line.slice(i + 1).trim()];
    }
    if (cells.length >= 2 && /^\d+\.?$/.test(cells[0])) cells = cells.slice(1); // a serial-number column
    if (cells.length >= 2) {
      const label = cells[0].replace(/\s*\*\s*$/, "").replace(/\s*:\s*$/, "");
      if (HEADER.test(label)) continue;
      out.push({ section, label, value: cells[cells.length - 1] });
    } else if (!HEADER.test(line)) {
      section = line.replace(/\s*:\s*$/, "");
    }
  }
  return out;
}

export const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9≤≥±%.]+/g, "");

// Same parameter? Exact match, or one name contains the other (long enough to mean something).
export function sameLabel(a: string, b: string) {
  const x = norm(a).replace(/[≤≥±%.]/g, ""), y = norm(b).replace(/[≤≥±%.]/g, "");
  if (!x || !y) return false;
  if (x === y) return true;
  const [s, l] = x.length < y.length ? [x, y] : [y, x];
  return s.length >= 6 && l.includes(s);
}

// A tender's section heading, mapped to the sheet's own section when it is the same kind.
function mapSection(s?: string): string {
  if (!s) return SECTIONS.tech;
  if (/service|warranty|installation|commission|training/i.test(s)) return SECTIONS.service;
  if (/certif|test report|standard/i.test(s)) return SECTIONS.cert;
  if (/feature/i.test(s)) return SECTIONS.features;
  if (/technical|specification|parameter/i.test(s)) return SECTIONS.tech;
  return s;
}

/** Puts a tender's lines on the sheet: matched rows get the requirement, new ones are added.
    "Complies" is set only where the offer already equals the requirement; every other row
    is left for the company to decide (an added row copies the requirement as the offer, marked to check). */
export function applyTender(rows: GemRow[], lines: TenderLine[]) {
  const next = rows.map((r) => ({ ...r }));
  let matched = 0, added = 0;
  for (const l of lines) {
    const hit = next.find((r) => sameLabel(r.label, l.label));
    if (hit) {
      hit.required = l.value;
      if (!hit.offered) { hit.offered = l.value; hit.check = true; }
      hit.compliance = !hit.check && norm(hit.offered) === norm(l.value) ? "Complies" : "";
      matched++;
    } else {
      next.push({ id: rowId(), section: mapSection(l.section), label: l.label, required: l.value, offered: l.value, compliance: "", check: true });
      added++;
    }
  }
  return { rows: next, matched, added };
}

/** A row the company should look at before filing: added from the tender, no offer, or an offer that differs from the requirement. */
export const needsCheck = (r: GemRow) => !!r.check || !r.offered.trim() || (!!r.required.trim() && norm(r.required) !== norm(r.offered));
