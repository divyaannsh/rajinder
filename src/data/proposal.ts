import { company, heritage, models, registrations, type Model } from "@/data/site";
import { finYear, seqOf, today } from "@/data/quote";

/* Detailed quotation (Word). The client's chosen layout: cover, key features, scope of supply,
   technical data sheet, accessories with safety & protection, commercial terms. The default text
   comes from Rajindra's own 1 TR quotation and data sheet; every line can be edited per quotation. */

export type FeatureGroup = { heading: string; points: string }; // points: one per line
export type ScopeRow = { item: string; description: string; make: string }; // description / make: one per line
export type DataRow = { param: string; unit: string; value: string };
export type TermRow = { label: string; value: string; note?: string }; // note: one per line, printed under the value

export type Proposal = {
  no: string;
  date: string; // yyyy-mm-dd
  capacity: string; // "1 TR"
  product: string; // "Water-Cooled Chiller"
  model: string; // "RAC 1.0-T"
  photo: string; // site path or data URL
  to: { org: string; attention: string; phone: string; email: string; address: string };
  features: FeatureGroup[];
  scope: ScopeRow[];
  data: DataRow[];
  accessories: string;
  safety: string; // one per line
  price: string; // "1,20,000"
  terms: TermRow[];
  contact: { name: string; phone: string; email: string };
};

export const titleOf = (p: Proposal) =>
  `Quotation for Supply, Installation, Commissioning and Warranty Services for ${p.capacity} ${p.product}`.replace(/\s+/g, " ").trim();
export const lines = (s: string) => s.split("\n").map((x) => x.trim()).filter(Boolean);

const tons = (m: Model) => parseFloat(m.name.replace(/[^\d.]/g, ""));
const kcal = (w: number) => Math.round((w * 0.86) / 10) * 10;

// In each point, a closing "(…)" is printed bold: the benefit, as in the chosen layout.
export const DEFAULT_FEATURES: FeatureGroup[] = [
  { heading: "Housing", points: [
    "Frame in CRCA sheet steel with 7-tank degreasing and powder coating. (Durable and rust resistant)",
    "Colour RAL 7035 white with Pepsi blue panels. (Clean look for labs and plants)",
    "Removable side panels. (Easy service and electrical access)",
    "Castor wheels or hard mounting, as required at site. (Easy to move or fix in place)",
  ].join("\n") },
  { heading: "Refrigerant circuit", points: [
    "Eco-friendly refrigerant R-407C; other refrigerants on request. (CFC-free)",
    "Hermetically sealed reciprocating / scroll compressor from Emerson, Tecumseh or equivalent, with F class motor insulation. (Proven compressors, long life)",
    "Air-cooled condenser with internally grooved copper tubes and aluminium fins. (Sized for Indian summers up to 50 °C ambient)",
    "Axial condenser fan with F class motor, IP44. (Runs cool in hot plant rooms)",
    "Brazed plate heat exchanger (BPHE) evaporator in SS 316, tested at 40 bar. (High heat transfer, no corrosion)",
    "Filter drier, HP and LP switches and thermostatic expansion valve in the refrigeration line. (Clean, protected refrigerant circuit)",
  ].join("\n") },
  { heading: "Water circuit", points: [
    "SS 304 reservoir with nitrile rubber insulation. (Contamination free, no condensation)",
    "Centrifugal pump with SS 304 impeller and SS casing, EPDM mechanical seal, IP65 motor. (No rust in the water line)",
    "CPVC (Astral) piping and analog pressure gauge. (Leak-free, easy to check)",
    "Temperature sensor, anti-freeze (AFT) sensor and bypass valve at the pump discharge. (Protects the evaporator and pump)",
  ].join("\n") },
  { heading: "Switch board", points: [
    "Microprocessor / PLC controller with LCD / LED display and 2 NTC probes. (±1 °C temperature accuracy)",
    "MPCB, contactors, MCB and main switch complying with IEC standards. (Independent protection for each motor)",
    "Single phase preventer, indicators, cable glands, terminal blocks and lugs. (Safe wiring, clear status at a glance)",
    "Powder-coated electrical cabinet with industrial lock: IP54 for outdoor, IP41 for indoor installation. (Electrical panel protected at site)",
  ].join("\n") },
];

// Split a line so that its closing "(…)" can be printed bold.
export function emphasis(text: string): { text: string; bold: boolean }[] {
  const m = text.match(/^(.*?)\s*(\([^()]*\))\.?\s*$/);
  return m && m[1] ? [{ text: `${m[1]} `, bold: false }, { text: m[2], bold: true }] : [{ text, bold: false }];
}

// The band under the cover photo.
export const highlights: [string, string][] = [
  ["ISO CERTIFIED", "9001 · 14001 · 45001"],
  ["MADE IN INDIA", `Own works, since ${heritage.since}`],
  ["EXPERT SUPPORT", "Installation & AMC"],
  ["WARRANTY", "12 months"],
];

// The navy contact band at the foot of every page.
export const contactItems = () => [
  ["EMAIL", company.email],
  ["PHONE", company.phoneDisplay],
  [registrations.firmName.toUpperCase(), `GSTIN: ${registrations.gstin[0]?.value ?? ""}`],
  ["WEBSITE", company.website.replace(/^https?:\/\//, "")],
];

export const DEFAULT_SCOPE: ScopeRow[] = [
  { item: "Compressor", description: "Hermetically sealed\nReciprocating / scroll\nF class motor insulation", make: "Emerson / Tecumseh / Equivalent" },
  { item: "Condenser", description: "Air-cooled\nInternally grooved copper tubes\nAluminium fins", make: "Reputed" },
  { item: "Condenser fan", description: "Axial flow\nF class insulated motor, IP44", make: "Reputed" },
  { item: "Evaporator", description: "Brazed plate heat exchanger (BPHE)\nSS 316, tested at 40 bar", make: "Danfoss / Equivalent" },
  { item: "Refrigeration controls and accessories", description: "Filter drier\nThermostatic expansion valve\nHP & LP switches\nSeamless copper piping with silver-brazed joints\nNitrile rubber insulation on the low side", make: "Emerson / Danfoss\nDanfoss\nDanfoss\nReputed\nArmacell / Equivalent" },
  { item: "Electrical controls and accessories", description: "Temperature controller\nMPCB, contactor, MCB, main switch\nSingle phase preventer\nIndicators, wiring", make: "Microprocessor / PLC\nSchneider / Siemens / ABB\nReputed\nReputed" },
  { item: "Structure", description: "CRCA frame and panels\nPowder coated", make: "In-house" },
  { item: "Pump", description: "Centrifugal, SS 304 impeller", make: "Sumo / Adelino / Equivalent" },
  { item: "Tank", description: "SS 304, nitrile rubber insulated", make: "In-house" },
];

export function defaultData(m?: Model): DataRow[] {
  const w = m?.capacityW ?? 3500;
  const tr = m ? tons(m) : 1;
  return [
    { param: "Model", unit: "—", value: m?.name ?? "RAC 1.0-T" },
    { param: "Brand", unit: "—", value: "Rajindra" },
    { param: "Manufacturer", unit: "—", value: registrations.firmName },
    { param: "Nominal cooling capacity", unit: "TR", value: String(tr) },
    { param: "Nominal cooling capacity", unit: "kW", value: (w / 1000).toFixed(1) },
    { param: "Heat load", unit: "kcal/h", value: kcal(w).toLocaleString("en-IN") },
    { param: "Application", unit: "—", value: "Water chiller" },
    { param: "Chilled water outlet temperature", unit: "°C", value: "15" },
    { param: "Flow rate", unit: "LPM", value: m?.flow ? `${m.flow}` : "40" },
    { param: "Pressure", unit: "bar", value: "2–3" },
    { param: "Cooling media", unit: "—", value: "Soft / DM water" },
    { param: "Refrigerant", unit: "—", value: "R-407C" },
    { param: "No. of compressor circuits", unit: "No.", value: "1" },
    { param: "Compressor type", unit: "—", value: "Reciprocating, hermetically sealed" },
    { param: "Controller", unit: "—", value: "Microprocessor" },
    { param: "Temperature stability", unit: "°C", value: "±1" },
    { param: "Condenser", unit: "—", value: "Air-cooled, copper tubes with aluminium fins" },
    { param: "Expansion device", unit: "—", value: "Thermostatic expansion valve / capillary" },
    { param: "Evaporator", unit: "—", value: "Brazed plate heat exchanger, SS 316 plates" },
    { param: "Reservoir volume / MOC", unit: "—", value: `${m?.tank ?? "25 L"}, SS 304` },
    { param: "Pump", unit: "—", value: m?.pump ? `${m.pump}` : "Centrifugal, SS 304 impeller and SS casing" },
    { param: "Wetted parts", unit: "—", value: "CPVC (Astral)" },
    { param: "Frame / coating", unit: "—", value: "CRCA, powder coated" },
    { param: "Colour", unit: "—", value: "RAL 7035 white & Pepsi blue" },
    { param: "Mounting", unit: "—", value: "Castor wheels" },
    { param: "Power supply", unit: "—", value: m?.supply ?? "3 phase, 400–440 V, 50 Hz" },
    { param: "Hydraulic connection", unit: "—", value: '1/2" BSP' },
    { param: "Rated / maximum ambient", unit: "°C", value: "45 / 50" },
    { param: "Minimum ambient", unit: "°C", value: "10" },
    { param: "Installation", unit: "—", value: "Indoor" },
    { param: "Air flow direction", unit: "—", value: "Side" },
    { param: "Weight", unit: "kg", value: m?.weight ?? "100" },
    { param: "Noise", unit: "dB", value: "75–80" },
  ];
}

export const DEFAULT_ACCESSORIES =
  "Compressor, air-cooled condenser with fan, BPHE evaporator, filter drier, thermostatic expansion valve, HP & LP switches, " +
  "SS 304 reservoir with insulation, centrifugal pump, CPVC piping, analog pressure gauge, temperature sensor, anti-freeze (AFT) sensor, " +
  "bypass valve at pump discharge, microprocessor / PLC controller with display, MPCB, contactors, MCB, main switch, single phase preventer, " +
  "indicators, cabling and cable glands, powder-coated CRCA cabinet with castor wheels, first charge of refrigerant and compressor oil.";

export const DEFAULT_SAFETY = [
  "High pressure (HP) trip: protects the compressor when the condenser is choked, the condenser fan is not working or hot air short-circuits.",
  "Low pressure (LP) trip: protects against gas leakage, a choked refrigeration system or no water flow due to evaporator freezing.",
  "Overload relay (OLR) trip on all electrical components.",
  "Anti-freeze (AFT) trip: prevents the evaporator from freezing, including on pump failure.",
  "Single phase preventer.",
  "Phase failure protection.",
  "Short-circuit protection (MCB / MPCB).",
  "Compressor anti-short-cycle timer.",
  "Temperature sensor failure alarm.",
].join("\n");

export const DEFAULT_TERMS: TermRow[] = [
  { label: "Tank capacity & pumps", value: "Included" },
  { label: "Brand name", value: "Rajindra" },
  { label: "Packing charges", value: "Included" },
  { label: "GST", value: "18% extra" },
  { label: "HSN code", value: "84181090" },
  { label: "Freight", value: "Extra, at actual" },
  { label: "Insurance, octroi, entry tax, LBT", value: "Within customer's scope" },
  { label: "Installation / commissioning", value: "Within customer's scope", note: [
    "Unloading, shifting and placing of the chiller, including foundation.",
    "Power cable, piping and pipe fittings between the chiller and the process machine.",
    "Any duct for exhaust or ventilation of the chiller.",
    "Supply of soft / RO water and regular maintenance of the chiller.",
  ].join("\n") },
  { label: "Warranty", value: "12 months from the date of dispatch", note: [
    "We repair or replace, within reasonable time, parts that fail from faulty design, material or workmanship, provided the plant is used properly. Replaced parts become our property.",
    "Not covered: consequential loss, refrigerant beyond the first charge, consumables such as oil and filters, routine maintenance and condenser cleaning, and deterioration from atmospheric conditions, idling or improper storage.",
  ].join("\n") },
  { label: "Delivery", value: "1 to 2 weeks after receipt of confirmed order" },
  { label: "Quotation validity", value: "30 days" },
  { label: "Payment terms", value: "100% advance along with order" },
];

const QUOTE_SAVED = "rajindra-quote-saved"; // the short quotation tool's saved list and numbering, shared so numbers never repeat
const QUOTE_PREFS = "rajindra-quote-prefs";
export const PROPOSAL_SAVED = "rajindra-proposal-saved";
export const PROPOSAL_CURRENT = "rajindra-proposal-current-v2"; // v2: restyled layout with bold benefits; earlier drafts start fresh

const read = <T,>(key: string, fallback: T): T => {
  try { const v = localStorage.getItem(key); return v ? (JSON.parse(v) as T) : fallback; } catch { return fallback; }
};

export function nextProposalNo(date: string) {
  const fy = finYear(date);
  const used = [
    ...read<{ no: string }[]>(QUOTE_SAVED, []).map((x) => x.no),
    ...read<{ no: string }[]>(PROPOSAL_SAVED, []).map((x) => x.no),
  ];
  const last = read<{ lastNo?: Record<string, number> }>(QUOTE_PREFS, {}).lastNo?.[fy] ?? 0;
  const n = Math.max(last, ...used.map((u) => seqOf(u, fy))) + 1;
  return `RAC/QT/${fy}/${String(n).padStart(3, "0")}`;
}

// Record the number in the short quotation tool's counter too.
export function claimNo(no: string, date: string) {
  const fy = finYear(date);
  const prefs = read<Record<string, unknown> & { lastNo?: Record<string, number> }>(QUOTE_PREFS, {});
  const lastNo = { ...(prefs.lastNo ?? {}), [fy]: Math.max(prefs.lastNo?.[fy] ?? 0, seqOf(no, fy)) };
  localStorage.setItem(QUOTE_PREFS, JSON.stringify({ ...prefs, lastNo }));
}

export function applyModel(p: Proposal, name: string): Proposal {
  const m = models.find((x) => x.name === name);
  if (!m) return p;
  return { ...p, model: m.name, capacity: `${tons(m)} TR`, photo: m.photo ?? p.photo, data: defaultData(m) };
}

export function newProposal(): Proposal {
  const date = today();
  const m = models.find((x) => x.name === "1.0-T");
  return {
    no: nextProposalNo(date),
    date,
    capacity: "1 TR",
    product: "Air-Cooled Water Chiller",
    model: m?.name ?? "1.0-T",
    photo: m?.photo ?? "/images/models/1.0-t.webp",
    to: { org: "", attention: "", phone: "", email: "", address: "" },
    features: DEFAULT_FEATURES,
    scope: DEFAULT_SCOPE,
    data: defaultData(m),
    accessories: DEFAULT_ACCESSORIES,
    safety: DEFAULT_SAFETY,
    price: "",
    terms: DEFAULT_TERMS,
    contact: { name: "Manoj Gupta", phone: company.phoneDisplay, email: company.email },
  };
}

export const ordering = () => [
  registrations.firmName,
  `Office: ${company.office}`,
  `Works: ${company.factory}`,
  `GSTIN: ${registrations.gstin.map((g) => `${g.value} (${g.state})`).join(", ")}`,
  company.website.replace(/^https?:\/\//, ""),
];
