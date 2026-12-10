// Data and sums for the quotation maker (/quotation/, an unlisted page for the company's own use).
// Prices are never stored in the website's code: they are typed on the page and kept in that browser.
import { ON_REQUEST, company, modelSpecs, models, products, registrations, type Model } from "./site";
import { modelValue, rowId } from "./gem";

// GST state codes (first two digits of a GSTIN)
export const STATES: Record<string, string> = {
  "01": "Jammu and Kashmir", "02": "Himachal Pradesh", "03": "Punjab", "04": "Chandigarh", "05": "Uttarakhand", "06": "Haryana",
  "07": "Delhi", "08": "Rajasthan", "09": "Uttar Pradesh", "10": "Bihar", "11": "Sikkim", "12": "Arunachal Pradesh", "13": "Nagaland",
  "14": "Manipur", "15": "Mizoram", "16": "Tripura", "17": "Meghalaya", "18": "Assam", "19": "West Bengal", "20": "Jharkhand",
  "21": "Odisha", "22": "Chhattisgarh", "23": "Madhya Pradesh", "24": "Gujarat", "26": "Dadra and Nagar Haveli and Daman and Diu",
  "27": "Maharashtra", "29": "Karnataka", "30": "Goa", "31": "Lakshadweep", "32": "Kerala", "33": "Tamil Nadu", "34": "Puducherry",
  "35": "Andaman and Nicobar Islands", "36": "Telangana", "37": "Andhra Pradesh", "38": "Ladakh", "97": "Other Territory",
};
export const gstinState = (gstin: string) => {
  const g = gstin.trim().toUpperCase();
  return /^\d{2}[A-Z0-9]{13}$/.test(g) && STATES[g.slice(0, 2)] ? g.slice(0, 2) : "";
};

// The two registrations a quotation can be issued from
export const ISSUERS = registrations.gstin.map((g) => {
  const code = g.value.slice(0, 2);
  return { code, gstin: g.value, pan: g.value.slice(2, 12), label: code === "07" ? "Delhi office" : "Greater Noida works", address: code === "07" ? company.office : company.factory };
});
export const issuer = (code: string) => ISSUERS.find((i) => i.code === code) ?? ISSUERS[0];

export type QuoteItem = { id: string; model?: string; description: string; hsn: string; qty: number; unit: string; rate: number };
export type Customer = { name: string; org: string; address: string; gstin: string; state: string; phone: string; email: string };
export type TaxMode = "auto" | "intra" | "inter" | "none";
export type Quote = {
  no: string;
  date: string; // yyyy-mm-dd
  validDays: number;
  from: string; // state code of the issuing GSTIN
  to: Customer;
  ref: string;
  subject: string;
  intro: string;
  items: QuoteItem[];
  gstRate: number;
  taxMode: TaxMode;
  showSpecs: boolean;
  terms: string; // one per line
  bank: string;
  stampId?: string;
  stampMm?: number;
};

// Kept in the browser: the company's own defaults and the last rate typed for each model
export type Prefs = { hsn: string; terms: string; bank: string; rates: Record<string, number>; lastNo: Record<string, number> };

// Ordinary terms to start from; the company edits them once and saves them as its default.
export const DEFAULT_TERMS = [
  "Payment: 50% advance with the purchase order, balance before dispatch.",
  "Delivery: 3–4 weeks from the receipt of the purchase order and advance.",
  "Freight, packing and insurance: extra at actuals, unless shown above.",
  "Installation and commissioning: by our engineers at site. Electrical supply, water connection and civil work up to the unit by the customer.",
  "Warranty: 12 months from the date of commissioning against manufacturing defects.",
  "GST: as shown above; the rate in force on the date of invoice applies.",
].join("\n");

export const DEFAULT_PREFS: Prefs = { hsn: "84186990", terms: DEFAULT_TERMS, bank: "", rates: {}, lastNo: {} };

export const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
export const addDays = (date: string, n: number) => {
  const d = new Date(date + "T00:00");
  d.setDate(d.getDate() + n);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

// Quotation numbers run per financial year (April–March): RAC/QT/26-27/001
export const finYear = (date: string) => {
  const d = new Date(date + "T00:00");
  const y = d.getMonth() >= 3 ? d.getFullYear() : d.getFullYear() - 1;
  return `${String(y).slice(2)}-${String(y + 1).slice(2)}`;
};
export const seqOf = (no: string, fy: string) => {
  const m = no.match(new RegExp(`/${fy}/(\\d+)$`));
  return m ? parseInt(m[1], 10) : 0;
};
export function nextNo(date: string, used: string[], lastNo: Record<string, number>) {
  const fy = finYear(date);
  const n = Math.max(lastNo[fy] ?? 0, ...used.map((u) => seqOf(u, fy))) + 1;
  return `RAC/QT/${fy}/${String(n).padStart(3, "0")}`;
}

const tons = (m: Model) => parseFloat(m.name.replace(/[^\d.]/g, ""));

export function modelItem(m: Model, prefs: Prefs): QuoteItem {
  const specs = [
    `Cooling capacity ${(m.capacityW / 1000).toFixed(1)} kW (${tons(m).toFixed(1)} TR)`,
    "temperature stability ±1 °C",
    m.pump && `${m.pump} pump${m.flow ? `, ${m.flow} L/min` : ""}`,
    m.tank && `${m.tank} tank`,
    m.supply,
  ].filter(Boolean).join(", ");
  return {
    id: rowId(), model: m.name, hsn: prefs.hsn, qty: 1, unit: "Nos.", rate: prefs.rates[m.name] ?? 0,
    // keep numbers with their units on one line ("±1 °C", "50/60 Hz")
    description: `Laboratory recirculating water chiller, Model ${m.name}\n${specs.replace(/(\d) (°C|Hz|V|L|kW|TR)\b/g, "$1\u00a0$2").replace(/(\d) (°C|L\/min)/g, "$1\u00a0$2")}`,
  };
}
export function productItem(slug: string, prefs: Prefs): QuoteItem {
  const p = products.find((x) => x.slug === slug);
  return { id: rowId(), hsn: prefs.hsn, qty: 1, unit: "Nos.", rate: 0, description: p ? `${p.name}\nCapacity: ` : "" };
}
export const blankItem = (): QuoteItem => ({ id: rowId(), hsn: "", qty: 1, unit: "Nos.", rate: 0, description: "" });

export function newQuote(prefs: Prefs, no: string, date = today()): Quote {
  return {
    no, date, validDays: 30, from: "07",
    to: { name: "", org: "", address: "", gstin: "", state: "", phone: "", email: "" },
    ref: "", subject: "Quotation for laboratory water chiller",
    intro: "Dear Sir / Madam,\nThank you for your enquiry. We are pleased to quote as under:",
    items: [modelItem(models.find((m) => m.name === "1.0-T") ?? models[0], prefs)],
    gstRate: 18, taxMode: "auto", showSpecs: true, terms: prefs.terms, bank: prefs.bank,
  };
}

// Technical table printed under the prices for each model quoted
export const specRows = (m: Model): [string, string][] => [
  ["Cooling capacity", modelValue(m, "capacity")],
  ["Temperature stability", "±1 °C"],
  ...modelSpecs(m).filter(([, v]) => v !== ON_REQUEST),
];
export const quotedModels = (q: Quote) => [...new Set(q.items.map((i) => i.model).filter(Boolean))].map((n) => models.find((m) => m.name === n)!).filter(Boolean);

/* ───────── sums ───────── */

const r2 = (n: number) => Math.round(n * 100) / 100;
export const inr = (n: number) => n.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function totals(q: Quote) {
  const lines = q.items.map((i) => r2((+i.qty || 0) * (+i.rate || 0)));
  const sub = r2(lines.reduce((s, x) => s + x, 0));
  const buyer = gstinState(q.to.gstin) || q.to.state;
  // same state → CGST + SGST; another state → IGST; state not known yet → one GST line (the total is the same)
  const kind = q.taxMode === "auto" ? (!buyer ? "gst" : buyer === q.from ? "intra" : "inter") : q.taxMode;
  const rate = kind === "none" ? 0 : +q.gstRate || 0;
  const half = r2((sub * rate) / 200);
  const tax = kind === "intra" ? r2(half * 2) : r2((sub * rate) / 100);
  const taxLines: [string, number][] =
    kind === "intra" ? [[`CGST @ ${rate / 2}%`, half], [`SGST @ ${rate / 2}%`, half]]
    : kind === "inter" ? [[`IGST @ ${rate}%`, tax]]
    : kind === "gst" ? [[`GST @ ${rate}%`, tax]]
    : [];
  const gross = r2(sub + tax);
  const grand = Math.round(gross);
  return { lines, sub, buyer, kind, taxLines, tax, roundOff: r2(grand - gross), grand, words: inWords(grand) };
}

/* ───────── amount in words, Indian system (lakh, crore) ───────── */

const ONES = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
const TENS = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
const two = (n: number) => (n < 20 ? ONES[n] : TENS[Math.floor(n / 10)] + (n % 10 ? `-${ONES[n % 10]}` : ""));
const three = (n: number) => [n >= 100 ? `${ONES[Math.floor(n / 100)]} Hundred` : "", two(n % 100)].filter(Boolean).join(" ");
function words(n: number): string {
  if (n === 0) return "";
  const crore = Math.floor(n / 1e7), lakh = Math.floor((n % 1e7) / 1e5), thousand = Math.floor((n % 1e5) / 1000), rest = n % 1000;
  return [crore ? `${words(crore)} Crore` : "", lakh ? `${two(lakh)} Lakh` : "", thousand ? `${two(thousand)} Thousand` : "", three(rest)].filter(Boolean).join(" ");
}
export function inWords(amount: number) {
  const n = Math.floor(Math.abs(amount));
  const paise = Math.round((Math.abs(amount) - n) * 100);
  return `Rupees ${words(n) || "Zero"}${paise ? ` and ${two(paise)} Paise` : ""} Only`;
}
