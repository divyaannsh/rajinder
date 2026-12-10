// Website chatbot: answers ONLY from the site's own data (site.ts). No AI, no server.
// A question it cannot match, or one whose answer is not on the website (prices, delivery time,
// unconfirmed clients…), is sent to a phone call / WhatsApp instead of being guessed.

import {
  afterSales, certificateDocs, certifications, clientLogos, clientNames, company, downloads, faqs, founder, heritage,
  industries, installs, labApplications, labReasons, models, products, registrations, specialities, testimonials, unconfirmedClients,
} from "./site";

export type BotLink = { label: string; href: string; external?: boolean };
export type BotReply = { text: string; links?: BotLink[]; call?: boolean };

const CALL: BotLink = { label: `Call ${company.phoneDisplay}`, href: `tel:${company.phoneTel}` };
const WHATSAPP: BotLink = { label: "WhatsApp us", href: company.whatsapp, external: true };
const QUOTE: BotLink = { label: "Get a quotation", href: "/contact/" };

export const FALLBACK: BotReply = {
  text:
    `Sorry, I don't have that information on our website.\n` +
    `Please call our team on ${company.phoneDisplay} (${company.hours}) or message us on WhatsApp. They will help you directly.`,
  links: [CALL, WHATSAPP],
  call: true,
};

export const WELCOME: BotReply = {
  text:
    `Hello! I'm the Rajindra assistant. Ask me about our chillers, lab chiller models, clients, address, timings or services.\n` +
    `You can ask in Hindi or English. For anything I can't answer, I'll connect you to our team by phone.`,
};

export const SUGGESTIONS = ["Products", "Lab chiller models", "Price / quotation", "Our clients", "Address & timings", "Service & repair"];

/* ───────── text helpers ───────── */

export function norm(s: string): string {
  s = s.replace(/[०-९]/g, (d) => String(d.charCodeAt(0) - 0x0966));
  return ` ${s.toLowerCase().replace(/[-_/]/g, " ").replace(/[^\p{L}\p{M}\p{N}.\s]/gu, " ").replace(/\.(?!\d)/g, " ").replace(/\s+/g, " ").trim()} `;
}
const tokens = (q: string) => q.trim().split(" ").filter(Boolean);
const list = (xs: readonly string[]) => xs.map((x) => `• ${x}`).join("\n");
const kw = (w: number) => `${(w / 1000).toFixed(1)} kW`;

/* ───────── answers built from site data ───────── */

const cities = [...new Set(installs.map((i) => i.place).filter((p) => p && p !== "—"))];

const productReply = (slug: string): BotReply => {
  const p = products.find((x) => x.slug === slug)!;
  return {
    text: `${p.name}: ${p.short}\n\nType: ${p.type}\nUsed for: ${p.uses.join(", ")}`,
    links: [{ label: `View ${p.name}`, href: `/products/${p.slug}/` }, QUOTE],
  };
};

const modelLine = (m: (typeof models)[number]) =>
  [`${m.name}: ${kw(m.capacityW)} cooling`, m.tank && `${m.tank} tank`, m.pump && `${m.pump} pump`, m.supply, m.weight && `weight ${m.weight.toLowerCase()}`]
    .filter(Boolean).join(", ") + (m.tank ? "" : " (other specifications on request)");

function modelReply(ton: number): BotReply {
  const m = models.find((x) => parseFloat(x.name.replace(/[^\d.]/g, "")) === ton);
  if (!m) {
    return {
      text:
        `Our standard lab chillers are ${models.map((x) => x.name).join(", ")}. ` +
        `We also build chillers to the capacity you need. For a ${ton} ton unit, please talk to our team.`,
      links: [CALL, QUOTE],
      call: true,
    };
  }
  const sheet = downloads.find((d) => d.title.includes("spec"));
  return {
    text: `${modelLine(m)}.\n\nFor the full specification, download the spec sheet. Our engineers confirm the final size for your instrument.`,
    links: [
      { label: `${m.name} spec sheet (PDF)`, href: `/downloads/spec-${m.name.toLowerCase().replace(/[^a-z0-9.]+/g, "-").replace(/-+$/, "")}.pdf`, external: true },
      ...(sheet ? [{ label: "All spec sheets (PDF)", href: sheet.file, external: true }] : []),
      QUOTE,
    ],
  };
}

/* ───────── client lookup ───────── */

type ClientHit = { name: string; uses: string[] };
const clientIndex: { keys: string[]; name: string }[] = [];
const addClient = (name: string, extra: string[] = []) => clientIndex.push({ name, keys: [norm(name), ...extra.map(norm)] });
clientLogos.forEach((c) => addClient(c.name));
clientNames.forEach((c) => addClient(c.place ? `${c.name} ${c.place}` : c.name, [c.name]));
installs.forEach((i) => addClient(i.org, [i.org.split(",")[0]]));
// common short forms people type
const ALIAS: Record<string, string> = {
  "iit bhu": "IIT (BHU) Varanasi", "bhu": "Banaras Hindu University", "ism": "IIT (ISM) Dhanbad", "iit dhanbad": "IIT (ISM) Dhanbad",
  "iit varanasi": "IIT (BHU) Varanasi", "du": "University of Delhi", "delhi university": "University of Delhi",
  "iocl": "Indian Oil R&D", "indian oil": "Indian Oil R&D", "iisc": "IISc Bengaluru", "iiser": "IISER Mohali",
  "sun pharmaceutical": "Sun Pharma", "maruti": "Maruti Suzuki Gurugram", "sail": "SAIL Durgapur", "gsi": "Geological Survey of India",
  "npl": "National Physical Laboratory", "jsw": "", "beml": "BEML KGF", "hal": "HAL Bengaluru", "bharat heavy electricals": "BHEL", "bel": "BEL Bengaluru", "bharat electronics": "BEL Bengaluru",
  "drdo": "DRDO", "jubilant": "Jubilant Generics", "ambuja": "Ambuja Cements", "arcelormittal": "ArcelorMittal Nippon Steel India",
  "imtech": "CSIR-IMTECH", "cbri": "CBRI Roorkee", "nii": "National Institute of Immunology", "thapar": "Thapar Institute of Engineering & Technology",
  "shiv nadar": "Shiv Nadar University", "jspl": "JSPL", "nuvoco": "Nuvoco Vistas Corp.", "ipca": "IPCA Pharma", "mkci": "Mitsui Kinzoku",
};
Object.entries(ALIAS).forEach(([k, v]) => v && clientIndex.push({ name: v, keys: [norm(k)] }));

function findClients(q: string): ClientHit[] {
  const found = new Map<string, ClientHit>();
  for (const c of clientIndex) {
    const key = c.keys.find((k) => k.trim().length >= 2 && q.includes(k));
    if (!key) continue;
    // prefer the longest match, e.g. "iit delhi" over "iit"
    const base = c.name.replace(/,.*$/, "");
    const uses = installs.filter((i) => norm(i.org).includes(norm(base)) || norm(base).includes(norm(i.org.split(",")[0]))).map((i) => (norm(i.org).includes(norm(i.place)) ? i.use : `${i.use} (${i.place})`));
    const prev = found.get(base);
    found.set(base, { name: base, uses: [...new Set([...(prev?.uses ?? []), ...uses])] });
  }
  // drop a hit that is contained in a longer hit ("IIT" inside "IIT Delhi")
  const names = [...found.keys()];
  return [...found.values()].filter((h) => !names.some((n) => n !== h.name && norm(n).includes(norm(h.name))));
}

const UNCONFIRMED = unconfirmedClients.map((n) => norm(n)).concat([norm("isro"), norm("barc"), norm("iaf"), norm("air force"), norm("mha"), norm("mod"), norm("ministry of defence"), norm("home affairs"), norm("इसरो"), norm("बार्क"), norm("वायु सेना"), norm("रक्षा मंत्रालय"), norm("गृह मंत्रालय")]);

/* ───────── intents ───────── */

type Intent = { id: string; keys: string[]; reply: () => BotReply };

const INTENTS: Intent[] = [

  { id: "price", keys: ["price", "prices", "cost", "rate", "rates", "kitna", "kitne", "kitne ka", "kimat", "keemat", "daam", "quotation", "quote", "budget", "charges", "rupees", "rs", "paisa", "kya rate", "कीमत", "दाम"],
    reply: () => ({
      text:
        `Prices depend on the capacity, model and your application, so they are not listed on the website.\n` +
        `Send your requirement for a quotation, or call our team for a quick price.`,
      links: [QUOTE, CALL, WHATSAPP], call: true,
    }) },

  { id: "contact", keys: ["phone", "number", "contact", "call", "mobile", "sampark", "baat", "helpline", "phone number", "contact number", "whatsapp", "नंबर", "फोन"],
    reply: () => ({ text: `Phone / WhatsApp: ${company.phoneDisplay}\nEmail: ${company.email}\nHours: ${company.hours}`, links: [CALL, WHATSAPP, { label: "Email us", href: `mailto:${company.email}` }] }) },
  { id: "email", keys: ["email", "mail", "gmail", "e mail", "ईमेल"],
    reply: () => ({ text: `Our email is ${company.email}.`, links: [{ label: "Email us", href: `mailto:${company.email}` }] }) },
  { id: "address", keys: ["address", "location", "located", "where", "kahan", "kaha", "kidhar", "pata", "office", "factory", "plant", "map", "direction", "directions", "visit", "greater noida", "noida", "delhi office", "पता"],
    reply: () => ({
      text: `Factory: ${company.factory}\n\nOffice: ${company.office}\n\nHours: ${company.hours}`,
      links: [{ label: "Open in Google Maps", href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(company.factoryMapQuery)}`, external: true }, CALL],
    }) },
  { id: "hours", keys: ["timing", "timings", "time", "hours", "open", "close", "closed", "khula", "khulta", "khulega", "band", "sunday", "saturday", "working hours", "kab", "holiday", "office time"],
    reply: () => ({ text: `We are open ${company.hours}. For breakdowns, our emergency line is ${company.phoneDisplay}.`, links: [CALL] }) },

  { id: "products", keys: ["product", "products", "chiller", "chillers", "kya banate", "banate", "manufacture", "make", "range", "items", "machine", "machines", "what do you", "sell", "bechte", "saman", "ac", "air conditioner", "air conditioning", "split", "ductable", "package unit", "screw chiller", "central plant", "panel ac"],
    reply: () => ({
      text:
        `We manufacture:\n${list(products.map((p) => p.name))}\n• Laboratory recirculating chillers (${models.map((m) => m.name).join(", ")})\n\n` +
        `We also supply: ${specialities.join(", ").toLowerCase()}.`,
      links: [{ label: "All products", href: "/products/" }, QUOTE],
    }) },
  { id: "p-water", keys: ["water chiller", "industrial chiller", "industrial water chiller", "process chiller", "process cooling", "machine cooling", "water cooled"], reply: () => productReply("industrial-water-chiller") },
  { id: "p-inverter", keys: ["inverter", "inverter chiller", "variable load", "energy saving chiller"], reply: () => productReply("inverter-water-chillers") },
  { id: "p-air", keys: ["air cooled", "aircooled", "air cooled chiller", "no cooling tower", "cooling tower"], reply: () => productReply("industrial-air-cooled-chiller") },

  { id: "lab", keys: ["lab", "labs", "laboratory", "recirculating", "lab chiller", "xrd", "xrf", "icp", "icp ms", "icp oes", "aas", "electron microscope", "sem", "tem", "laser", "sputtering", "magnet", "rotary", "rotavap", "distillation", "ppms", "squid", "x ray", "xray", "instrument", "spectrometer", "injection moulding", "packaging"],
    reply: () => ({
      text:
        `Our laboratory recirculating chillers hold the water temperature at ${heritage.stability} for instruments like ${labApplications.slice(0, 8).join(", ")} and more.\n\n` +
        `Models:\n${list(models.map(modelLine))}`,
      links: [{ label: "Lab chiller selector", href: "/#selector" }, QUOTE],
    }) },
  { id: "models", keys: ["model", "models", "spec", "specs", "specification", "specifications", "capacity", "ton", "tons", "tonnage", "tank", "weight", "kw", "kilowatt", "dimension", "dimensions", "size", "flow", "pump", "voltage", "power supply", "230v", "440v"],
    reply: () => ({
      text: `Standard lab chiller models:\n${list(models.map(modelLine))}\n\nAsk me about one size, e.g. "5 ton", for its details.`,
      links: downloads.map((d) => ({ label: `${d.title} (PDF)`, href: d.file, external: true })),
    }) },

  { id: "clients", keys: ["client", "clients", "customer", "customers", "reference", "references", "kis kis", "kaun kaun", "kisko", "worked with", "installations", "installed", "kahan kahan", "where installed", "track record", "iit", "iits"],
    reply: () => ({
      text:
        `Since ${heritage.since}, our chillers have gone to ${heritage.clients}+ clients across India, including DRDO labs, IITs, IISc, national laboratories, PSUs (HAL, BHEL, BEL, BEML, SAIL, Indian Oil) and pharma companies (Sun Pharma, Lupin, Glenmark, Torrent, Mankind).\n\n` +
        `Installations in: ${cities.slice(0, 14).join(", ")} and more.\nAsk me about a specific organisation, e.g. "IIT Roorkee".`,
      links: [{ label: "Full reference list", href: "/installations/" }],
    }) },
  { id: "reviews", keys: ["review", "reviews", "testimonial", "testimonials", "feedback", "customer feedback", "client feedback", "customer review", "customer reviews", "appreciation", "appreciation letter", "performance certificate", "performance letter", "customer letter", "rating", "ratings", "satisfied customers", "happy customers"],
    reply: () => ({
      text: testimonials.map((r) => `${r.org}, ${r.place} wrote to us (${r.received}) about the ${r.equipment} we supplied in ${r.supplied}:\n"${r.quote.split(". ").slice(-1)[0]}"\n— ${r.name}, ${r.role}`).join("\n\n"),
      links: [{ label: "Read on the website", href: "/#reviews" }, { label: "Full reference list", href: "/installations/" }],
    }) },
  { id: "certs", keys: ["iso", "ce", "certified", "certificate", "certificates", "certification", "msme", "ukca", "ukaf", "udyam", "qro", "quality", "standard", "approved", "9001", "14001", "45001"],
    reply: () => ({
      text:
        `We are a CE, UKCA and ISO certified MSME manufacturer.\n` +
        `${list(certificateDocs.map((c) => `${c.title}: ${c.number} (${c.meta.toLowerCase()})`))}\n` +
        `Other certifications: ${certifications.filter((c) => !c.name.startsWith("ISO")).map((c) => c.name).join(", ")}.`,
      links: [
        ...certificateDocs.map((c) => ({ label: `${c.title} (PDF)`, href: c.file, external: true })),
        { label: "Government & PSU details", href: "/government/" },
      ],
    }) },
  { id: "about", keys: ["about", "company", "since", "established", "experience", "years", "history", "kab se", "purani", "who are you", "rajindra", "kaun ho", "kya karte", "introduction", "details"],
    reply: () => ({ text: `${company.name} has built industrial and laboratory water chillers since ${heritage.since}, in our own factory in Greater Noida. We design, manufacture, install and service cooling systems for industry, research labs and government.`, links: [{ label: "About us", href: "/about/" }] }) },
  { id: "founder", keys: ["founder", "owner", "ceo", "director", "malik", "manoj", "manoj gupta", "who runs", "head", "md"],
    reply: () => ({ text: `${founder.name} is the ${founder.role} of ${company.name}.`, links: [{ label: "About us", href: "/about/" }] }) },

  { id: "service", keys: ["service", "services", "servicing", "installation", "install", "maintenance", "repair", "repairs", "amc", "cleaning", "replacement", "after sales", "support", "kharab", "breakdown", "emergency", "not cooling", "theek", "mechanic", "engineer", "technician", "complaint"],
    reply: () => ({
      text: `After-sales support we provide:\n${list(afterSales.map((a) => `${a.title}: ${a.text}`))}\n\nFor a breakdown, call us now.`,
      links: [CALL, WHATSAPP, { label: "Services", href: "/services/" }],
    }) },
  { id: "warranty", keys: ["warranty", "guarantee", "garanti", "gaurantee", "वारंटी"],
    reply: () => ({ text: `${faqs.find((f) => /warranty/i.test(f.q))!.a}\nFor the warranty period on a specific model, please ask our team.`, links: [CALL] }) },
  { id: "custom", keys: ["custom", "customized", "customised", "customize", "tailor", "tailor made", "as per requirement", "requirement", "special", "apne hisab", "according to"],
    reply: () => ({ text: faqs.find((f) => /customi[sz]ed/i.test(f.q))!.a, links: [QUOTE, CALL] }) },
  { id: "new", keys: ["brand new", "new or used", "new or old", "used", "second hand", "secondhand", "refurbished", "purana", "old machine"],
    reply: () => ({ text: faqs.find((f) => /brand new/i.test(f.a) || /new\?/i.test(f.q))!.a }) },
  { id: "industries", keys: ["industry", "industries", "plastic", "pharma", "pharmaceutical", "cnc", "printing", "warehouse", "manufacturing unit", "sector", "sectors", "which industries", "application", "applications"],
    reply: () => ({ text: `Industries we cool:\n${list(industries.map((i) => `${i.title}: ${i.text}`))}`, links: [{ label: "Services", href: "/services/" }] }) },
  { id: "energy", keys: ["energy", "power saving", "efficient", "efficiency", "bijli", "electricity", "hot gas", "pid", "water saving", "accurate", "stable", "why choose", "why rajindra", "kyun"],
    reply: () => ({ text: `Why our lab chillers:\n${list(labReasons.map((r) => `${r.title}: ${r.text}`))}` }) },
  { id: "govt", keys: ["government", "govt", "tender", "tenders", "gem", "gem id", "seller id", "psu", "rfq", "vendor", "registration", "gst", "gstin", "gst number", "sarkari", "procurement", "purchase order"],
    reply: () => ({
      text:
        `Our registration details (${registrations.firmName}):\n` +
        list([
          ...registrations.gstin.map((g) => `GSTIN (${g.state}): ${g.value}`),
          `GeM seller ID: ${registrations.gemSellerId}`,
          `Udyam (MSME): ${registrations.udyam}`,
        ]) +
        `\n\nCertificates and a product table are on our Government & PSU page. For other tender documents, please contact our team.`,
      links: [{ label: "Government & PSU", href: "/government/" }, CALL],
    }) },
  { id: "downloads", keys: ["brochure", "catalogue", "catalog", "pdf", "download", "datasheet", "data sheet", "spec sheet", "profile", "company profile"],
    reply: () => ({ text: "You can download these:", links: downloads.map((d) => ({ label: `${d.title} (${d.note})`, href: d.file, external: true })) }) },
  { id: "delivery", keys: ["delivery", "deliver", "dispatch", "shipping", "ship", "all india", "pan india", "outside", "abroad", "export", "overseas", "my city", "lead time", "kitne din", "kab tak", "days"],
    reply: () => ({
      text: `Our chillers are installed across India, in ${cities.length}+ cities such as ${cities.slice(0, 8).join(", ")}. For delivery time and charges to your location, please call our team.`,
      links: [CALL, WHATSAPP], call: true,
    }) },

  // last, so a tie with a real question ("hi, what is the price") goes to the question
  { id: "greet", keys: ["hi", "hello", "hey", "hii", "namaste", "namaskar", "good morning", "good evening", "kaise ho", "helo"],
    reply: () => WELCOME },
  { id: "thanks", keys: ["thanks", "thank you", "thank", "thx", "dhanyavad", "dhanyawad", "shukriya", "ok thanks", "bye", "theek hai"],
    reply: () => ({ text: `You're welcome! If you need anything else, call us on ${company.phoneDisplay}.`, links: [CALL] }) },
];

// Hindi (Devanagari) and extra Hinglish keywords. Questions may be in Hindi or English; answers stay in English.
const MORE_KEYS: Record<string, string[]> = {
  price: ["कीमत", "दाम", "रेट", "कितने का", "कितना", "कितने", "कोटेशन", "खर्च", "पैसे", "मूल्य", "भाव", "kitna padega", "kitne ka padega", "rate kya", "price batao"],
  contact: ["नंबर", "फोन", "फ़ोन", "संपर्क", "कॉल", "बात करनी", "मोबाइल", "व्हाट्सएप", "number dijiye", "number batao", "baat karni"],
  email: ["ईमेल", "मेल"],
  address: ["delhi", "dilli", "दिल्ली", "पता", "कहाँ", "कहां", "किधर", "ऑफिस", "दफ्तर", "फैक्ट्री", "लोकेशन", "जगह", "नोएडा", "kaha pe", "kahan pe", "jagah", "aana hai", "milne"],
  hours: ["समय", "टाइम", "टाइमिंग", "खुला", "खुलता", "खुलेगा", "बंद", "रविवार", "छुट्टी"],
  products: ["प्रोडक्ट", "उत्पाद", "चिलर", "मशीन", "क्या बनाते", "बनाते", "बेचते", "एसी", "kya kya", "milta hai"],
  "p-water": ["वाटर चिलर", "इंडस्ट्रियल चिलर", "प्रोसेस कूलिंग"],
  "p-inverter": ["इन्वर्टर", "इनवर्टर"],
  "p-air": ["एयर कूल्ड", "एयर कूलड"],
  lab: ["लैब", "प्रयोगशाला", "लेबोरेटरी"],
  models: ["टन", "मॉडल", "क्षमता", "कैपेसिटी", "साइज", "वजन", "टैंक", "स्पेसिफिकेशन"],
  clients: ["क्लाइंट", "ग्राहक", "कस्टमर", "किसको", "कहाँ कहाँ", "आईआईटी", "kahan lagaya", "kaha lagaya", "lagaya hai"],
  certs: ["सर्टिफिकेट", "प्रमाणपत्र", "आईएसओ", "सर्टिफाइड"],
  about: ["कंपनी", "के बारे में", "कब से", "अनुभव", "इतिहास", "kitne saal", "kab se ho"],
  founder: ["मालिक", "संस्थापक", "डायरेक्टर", "सीईओ", "मनोज"],
  service: ["सर्विस", "सेवा", "रिपेयर", "मरम्मत", "खराब", "इंस्टॉलेशन", "लगाना", "लगवाना", "मेंटेनेंस", "ठीक करना", "शिकायत", "इमरजेंसी", "lagwana", "lagate", "thik karna", "band ho gaya", "kaam nahi"],
  warranty: ["वारंटी", "गारंटी"],
  custom: ["कस्टम", "जरूरत के हिसाब", "अपने हिसाब", "zarurat ke hisab"],
  new: ["नया", "पुराना", "सेकंड हैंड", "naya hai"],
  industries: ["उद्योग", "इंडस्ट्री", "फार्मा", "प्लास्टिक", "दवा"],
  energy: ["बिजली", "ऊर्जा", "बचत", "bijli bachat"],
  govt: ["सरकारी", "टेंडर", "जीएसटी", "जेम", "पीएसयू"],
  downloads: ["ब्रोशर", "कैटलॉग", "डाउनलोड", "पीडीएफ"],
  delivery: ["डिलीवरी", "भेजते", "भेजोगे", "कितने दिन", "शिपिंग", "bhejte", "bhejoge", "kab milega"],
  greet: ["नमस्ते", "नमस्कार", "हेलो", "हाय", "प्रणाम"],
  thanks: ["धन्यवाद", "शुक्रिया", "थैंक्स", "ठीक है", "बाय"],
};
for (const it of INTENTS) it.keys.push(...(MORE_KEYS[it.id] ?? []));

/* ───────── matching ───────── */

// Words that appear in many questions count half, so "chiller kharab" goes to service, not products.
const GENERIC = new Set([
  "chiller", "chillers", "machine", "machines", "number", "details", "ac", "make", "time", "where", "kab", "office", "company", "delhi", "dilli", "दिल्ली",
  "चिलर", "मशीन", "ऑफिस", "दफ्तर", "कंपनी", "कितने", "कितना", "kitne", "kitna", "समय", "टाइम",
]);

function score(q: string, keys: string[]): number {
  const toks = tokens(q);
  let s = 0;
  for (const k of keys) {
    const nk = norm(k);
    const words = tokens(nk).length;
    if (words > 1) { if (q.includes(nk)) s += words * 1.5; continue; }
    const w = nk.trim();
    if (toks.includes(w)) s += GENERIC.has(w) ? 0.5 : 1;
    else if (w.length >= 5 && !GENERIC.has(w) && toks.some((t) => t.length >= 4 && (t.startsWith(w) || w.startsWith(t)))) s += 0.6; // plural / typo-ish
  }
  return s;
}

export function answer(input: string): BotReply {
  const q = norm(input);
  if (!q.trim()) return WELCOME;

  // 1. unconfirmed organisations: never claim them
  if (UNCONFIRMED.some((u) => q.includes(u))) {
    return { ...FALLBACK, text: `I can't confirm that from our website. Please ask our team directly on ${company.phoneDisplay}.` };
  }

  const ranked = INTENTS.map((it) => ({ it, s: score(q, it.keys) })).sort((a, b) => b.s - a.s);
  const best = ranked[0];

  // 2. a size in tons ("5 ton", "2t", "10 tr"), unless the question is about price
  const ton = q.match(/ (\d+(?:\.\d+)?) ?(?:t|ton|tons|tonne|tr|टन)(?= )/);
  const asksPrice = (ranked.find((r) => r.it.id === "price")?.s ?? 0) >= 1;
  if (ton && !asksPrice) return modelReply(parseFloat(ton[1]));

  // 3. a named organisation
  const hits = findClients(q);
  if (hits.length && !(best.s >= 2 && ["price", "address", "contact", "service"].includes(best.it.id))) {
    const lines = hits.slice(0, 4).map((h) => (h.uses.length ? `${h.name}: ${h.uses.slice(0, 4).join("; ")}` : `${h.name}`));
    return {
      text: `Yes, ${hits.map((h) => h.name).join(", ")} ${hits.length > 1 ? "are" : "is"} among our clients.\n${lines.some((l) => l.includes(":")) ? `\nWhere our chillers run:\n${list(lines)}` : ""}`.trim(),
      links: [{ label: "Full reference list", href: "/installations/" }],
    };
  }

  // 4. best keyword intent
  if (best.s >= 1) return best.it.reply();

  return FALLBACK;
}
