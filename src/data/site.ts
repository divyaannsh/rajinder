// All site copy in one place. Text comes from the company's existing website;
// values only Rajindra can supply are marked with `fillIn` and render as a yellow tag.

export const company = {
  name: "Rajindra Air Conditioner",
  shortName: "Rajindra",
  legalName: "Rajindra Air Conditioner (Rajindra Chiller)",
  tagline: "Pure cooling solutions",
  phoneDisplay: "+91-92666 63822",
  phoneTel: "+919266663822",
  email: "sales.rajindraaircon@gmail.com", // shown on the site and where contact-form enquiries are sent
  website: "https://www.rajindraairconditioners.com", // links, link previews, sitemap and the company profile use this
  whatsapp: "https://wa.me/919266663822?text=Hi%2C%20I%20am%20interested%20in%20your%20chillers.",
  hours: "Mon – Sat, 10:00 – 18:30",
  office: "F-45, Jor Bagh Rd, Block F, BK Dutt Colony, New Delhi, Delhi 110003",
  factory:
    "Plot no 487, Udyog Kendra 2, UPSIDC Site A, Ecotech III, Greater Noida, Habibpur, Uttar Pradesh 201306",
  // The full street address makes Google pick a "Plot No.487" in West Delhi; the estate name pins the factory.
  factoryMapQuery: "Udyog Kendra 2, Ecotech III, Greater Noida, Uttar Pradesh 201306",
  // Set when the site is built (static export), so the year and date stay current.
  founded: `© ${new Date().getFullYear()} Rajindra Chiller`,
  lastUpdated: new Date().toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" }),
};

export const mapEmbed = `https://www.google.com/maps?q=${encodeURIComponent(company.factoryMapQuery)}&output=embed`;
export const mapLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(company.factoryMapQuery)}`;

export const nav = [
  { href: "/", label: "Home" },
  { href: "/about/", label: "About" },
  { href: "/products/", label: "Products", children: true },
  { href: "/installations/", label: "Installations" },
  { href: "/services/", label: "Services" },
  { href: "/government/", label: "Government & PSU" },
  { href: "/contact/", label: "Contact" },
] as const;

export type Product = {
  slug: string;
  name: string;
  short: string;
  description: string[];
  image: string;
  photos?: string[]; // more photos of the product, shown on its page after the main one
  application: string;
  type: string;
  uses: string[];
};

export const products: Product[] = [
  {
    slug: "industrial-water-chiller",
    name: "Industrial water chiller",
    short:
      "Engineered for high efficiency, durability and uninterrupted industrial operations.",
    description: [
      "We manufacture industrial water chillers engineered for high efficiency, durability, and uninterrupted industrial operations.",
      "Our chillers provide accurate temperature control for manufacturing units, pharmaceutical plants, plastic industries, and process cooling applications.",
      "Designed with premium-grade components, our systems ensure long life and consistent cooling performance.",
    ],
    image: "/images/chiller-industrial.webp",
    application: "Process & machine cooling",
    type: "Air-cooled / water-cooled",
    uses: ["Manufacturing units", "Pharmaceutical plants", "Plastic industry", "Process cooling"],
  },
  {
    slug: "inverter-water-chillers",
    name: "Inverter water chillers",
    short:
      "Inverter-driven compressors match cooling capacity to the load for lower power use.",
    description: [
      "Rajindra Airconditioners offers advanced inverter chillers designed for energy-efficient and precise industrial cooling.",
      "Equipped with inverter-driven compressors, these chillers automatically adjust cooling capacity based on load demand, ensuring lower power consumption.",
    ],
    image: "/images/products/inverter-1.webp", // the company's 10 ton inverter chiller, cleaned-up photo
    photos: ["/images/products/inverter-2.webp"],
    application: "Variable-load process cooling",
    type: "Inverter compressor",
    uses: ["Variable process loads", "Precision cooling", "Energy-conscious plants"],
  },
  {
    slug: "industrial-air-cooled-chiller",
    name: "Industrial chiller",
    short: "Rejects heat to ambient air, so no cooling tower is needed and water use drops.",
    description: [
      "Rajindra Airconditioners manufactures industrial air-cooled chillers designed for reliable and energy-efficient cooling in industrial and process applications.",
      "These chillers use ambient air for heat rejection, eliminating the need for cooling towers and reducing water usage.",
    ],
    image: "/images/products/air-cooled-1.webp",
    photos: ["/images/products/air-cooled-2.webp", "/images/products/air-cooled-3.webp"],
    application: "Industrial & process applications",
    type: "Air-cooled",
    uses: ["Sites without a cooling tower", "Water-scarce locations", "Indoor & outdoor installation"],
  },
];

export const solutions = [
  { icon: "Droplets", title: "Industrial water chiller manufacturing", text: "High-performance industrial water chillers designed for process cooling, machine cooling, and continuous industrial operations." },
  { icon: "Fan", title: "Air-cooled & water-cooled chillers", text: "Energy-efficient air-cooled and water-cooled chiller systems for factories, production units, and industrial environments." },
  { icon: "Truck", title: "Portable process cooling chillers", text: "Compact and movable chillers ideal for plastic machines, CNC machines, printing units, and industrial equipment." },
  { icon: "Building2", title: "Industrial air conditioning systems", text: "Heavy-duty industrial air conditioning systems for factories, warehouses, and large production halls." },
  { icon: "SlidersHorizontal", title: "Customized cooling solutions", text: "Tailor-made cooling systems designed as per capacity requirements and specific industrial applications." },
  { icon: "ShieldCheck", title: "Certified manufacturing & compliance", text: "CE, UKCA & ISO certified MSME manufacturer delivering globally compliant and trusted cooling solutions." },
] as const;

export const industries = [
  { icon: "Container", title: "Plastic industry", text: "Process and portable chillers for plastic machines." },
  { icon: "Pill", title: "Pharmaceutical plants", text: "Accurate temperature control for pharmaceutical process cooling." },
  { icon: "Cog", title: "CNC machine shops", text: "Compact, movable chillers for CNC machines." },
  { icon: "Printer", title: "Printing units", text: "Process cooling for printing units and industrial equipment." },
  { icon: "Factory", title: "Manufacturing units", text: "Air-cooled and water-cooled chillers for production units." },
  { icon: "Warehouse", title: "Warehouses & halls", text: "Heavy-duty industrial AC for warehouses and large production halls." },
] as const;

export const reasons = [
  { icon: "Factory", title: "In-house manufacturing expertise", text: "All cooling systems are manufactured with in-house engineering expertise, ensuring complete control over design, quality, and performance." },
  { icon: "Snowflake", title: "Brand-new & quality-built products", text: "We deal only in new air conditioners and industrial water chillers, manufactured using high-grade components and tested for long-term reliability." },
  { icon: "SlidersHorizontal", title: "Customized cooling solutions", text: "Every application is different. We design and manufacture cooling systems tailored to specific capacity, usage, and industrial requirements." },
  { icon: "Gauge", title: "Performance & reliability focus", text: "Our systems deliver consistent cooling performance, durability, and stable operation even in demanding industrial environments." },
  { icon: "Award", title: "Trusted manufacturing brand", text: "With a strong commitment to quality and engineering excellence, Rajindra is steadily growing as a trusted name in industrial and commercial cooling." },
  { icon: "BadgeIndianRupee", title: "Factory-direct pricing", text: "As a manufacturer, Rajindra offers factory-direct pricing, ensuring competitive costs without compromising on quality." },
] as const;

export const steps = [
  { title: "Requirement understanding", text: "We start from the exact cooling requirement of your application." },
  { title: "Custom design & engineering", text: "Our engineering team designs a solution for performance and efficiency." },
  { title: "In-house manufacturing", text: "Built in our Greater Noida factory with premium-grade components." },
  { title: "Quality testing & delivery", text: "Every unit is tested for efficiency, durability and reliability before delivery." },
] as const;

export const afterSales = [
  { icon: "Wrench", title: "Installation", text: "Setting up and commissioning the system at your site." },
  { icon: "CalendarCheck", title: "Maintenance", text: "Scheduled servicing to keep cooling performance steady." },
  { icon: "Settings", title: "Repairs", text: "Diagnosis and repair when a unit stops cooling as it should." },
  { icon: "RefreshCw", title: "Replacements", text: "Replacing worn parts or older units with new ones." },
  { icon: "Wind", title: "Dust cleaning", text: "Cleaning condenser coils and filters so the unit runs efficiently." },
  { icon: "PhoneCall", title: "Emergency support", text: "24-hour number for breakdowns: +91-92666 63822." },
] as const;

export const certifications = [
  { src: "/images/cert-iso.png", name: "ISO 9001:2015" },
  { src: "/images/cert-ce.png", name: "CE" },
  { src: "/images/cert-msme.png", name: "Udyog Aadhar MSME" },
  { src: "/images/cert-qro.png", name: "QRO" },
  { src: "/images/cert-qro-seal.png", name: "QRO Certification" },
  { src: "/images/cert-ukaf.png", name: "UKAF CB-004" },
] as const;

// Registration numbers as printed on the company's Udyam, GST, GeM and ISO certificates.
export const registrations = {
  firmName: "Rajindra Air Conditioners",
  udyam: "UDYAM-DL-08-0003539",
  gstin: [
    { value: "07AAHPG6004D1ZA", state: "Delhi" },
    { value: "09AAHPG6004D1Z6", state: "Uttar Pradesh" },
  ],
  gemSellerId: "CE8F180000413503",
  isoBody: "UK Certification & Inspection Ltd (UKAF accredited)",
  isoVerify: "https://www.ukcertifications.org.uk/verify",
  isoValidTo: "24 March 2028",
};

// Scanned certificates, shown as cards on the Government & PSU page (image only, no PDF download).
export const certificateDocs = [
  { title: "ISO 9001:2015", subtitle: "Quality management system", number: "UQ-2025032529", meta: `Valid to ${registrations.isoValidTo}`, image: "/images/certs/iso-9001-2015.webp" },
  { title: "ISO 14001:2015", subtitle: "Environmental management system", number: "UQ-2025032530", meta: `Valid to ${registrations.isoValidTo}`, image: "/images/certs/iso-14001-2015.webp" },
  { title: "ISO 45001:2018", subtitle: "Occupational health & safety", number: "UQ-2025032531", meta: `Valid to ${registrations.isoValidTo}`, image: "/images/certs/iso-45001-2018.webp" },
  { title: "Udyam (MSME) registration", subtitle: "Micro enterprise · Manufacturing", number: registrations.udyam, meta: "Registered 28 Sep 2020", image: "/images/certs/udyam-registration.webp" },
] as const;

export const faqs = [
  { q: "Do you manufacture new cooling systems?", a: "Yes, Rajindra Air Conditioner specialises in the manufacturing of brand-new industrial water chillers and air conditioning systems for commercial and industrial use." },
  { q: "Do you provide customized chiller and AC solutions?", a: "Yes, we design and manufacture customized cooling systems based on required capacity, application, and operating conditions." },
  { q: "What types of chillers do you manufacture?", a: "We manufacture industrial water chillers, including air-cooled and water-cooled chillers, suitable for various industrial applications." },
  { q: "Are your products brand new?", a: "Yes, all our air conditioners and chillers are 100% new, factory-manufactured units, built using quality components and tested before delivery." },
  { q: "Do you offer warranty on your products?", a: "Yes, our products come with assured quality and manufacturer warranty, ensuring reliability and customer confidence." },
] as const;

export const stats = [
  { value: 850, suffix: "+", label: "Projects completed" },
  { value: 99, suffix: "%", label: "Customer satisfaction" },
] as const;

// Values only the company can supply. `fillIn: true` renders a yellow "to be filled" tag.
export const procurement: { label: string; value: string; fillIn?: boolean }[] = [
  { label: "Name of firm", value: registrations.firmName },
  { label: "Nature of business", value: "Manufacturer & supplier — industrial water chillers and air conditioning systems" },
  { label: "Factory address", value: company.factory },
  { label: "Office address", value: company.office },
  { label: "Udyam (MSME) registration no.", value: `${registrations.udyam} (Micro enterprise, manufacturing)` },
  { label: "GSTIN", value: registrations.gstin.map((g) => `${g.value} (${g.state})`).join(" · ") },
  { label: "GeM seller ID", value: registrations.gemSellerId },
  { label: "ISO certificates", value: `${certificateDocs.filter((c) => c.title.startsWith("ISO")).map((c) => `${c.title} (${c.number})`).join(" · ")} — valid to ${registrations.isoValidTo}` },
  { label: "Contact for tenders & RFQs", value: `${company.phoneDisplay} · ${company.email}` },
];

// Photos of Rajindra chillers (studio shots first, then the factory floor). Files in public/images/gallery.
export const gallery = [
  "Air-cooled water chiller with top-mounted fan",
  "Water chiller with top fan and pressure gauges",
  "Water chiller with control panel and isolator switch",
  "Large air-cooled chiller installed outdoors",
  "Air-cooled chiller with twin condenser grilles",
  "Panel chiller with digital controller and gauges",
  "Large air-cooled chiller on the factory floor",
  "Water chiller with control panel in the factory",
  "Compact water chiller on castor wheels",
  "Portable chiller, condenser fan side",
  "Compact chiller with front air grille",
  "Water chiller in the workshop",
  "Chiller unit, side view",
  "Chiller with dual controllers and isolator switches",
  "Tall panel chiller with control panel",
  "Portable chiller with condenser fan",
  "Water chiller ready for dispatch",
  "Portable chiller, rear view",
].map((alt, i) => ({ src: `/images/gallery/chiller-${String(i + 1).padStart(2, "0")}.webp`, alt }));

export const welcome = [
  "Rajindra Air Conditioner is a trusted manufacturer and supplier of new air conditioning systems and industrial water chillers, based in Greater Noida, Uttar Pradesh.",
  "We specialise in designing, manufacturing, and delivering high-performance cooling solutions for commercial and industrial applications.",
  "With a strong focus on quality engineering, reliability, and innovation, we provide cooling systems that meet modern industry demands and long-term operational efficiency.",
];

export const founder = {
  name: "Manoj Gupta",
  role: "Director, Founder & CEO",
  photo: "/images/founder.jpg",
  quote:
    "Manoj Gupta, Director, Founder & CEO of Rajindra Air Conditioner, leads the company with a strong focus on manufacturing excellence, quality-driven cooling solutions, and long-term business growth.",
};

// Government, defence and research organisations Rajindra has supplied to (as stated by the company).
// Names only — official logos and the State Emblem are not used without written permission.
// Keep the supply orders on file; a tender evaluator may ask for them.
export const govClients = [
  { icon: "Atom", abbr: "BARC", name: "Bhabha Atomic Research Centre", parent: "Department of Atomic Energy" },
  { icon: "Rocket", abbr: "DRDO", name: "Defence Research & Development Organisation", parent: "Ministry of Defence" },
  { icon: "Plane", abbr: "IAF", name: "Indian Air Force", parent: "Ministry of Defence" },
  { icon: "GraduationCap", abbr: "IITs", name: "Indian Institutes of Technology", parent: "Ministry of Education" },
  { icon: "FlaskConical", abbr: "R&D", name: "Government research & development laboratories", parent: "Central research establishments" },
  { icon: "Landmark", abbr: "MHA", name: "Ministry of Home Affairs", parent: "Government of India" },
] as const;

/* ───────── From the company brochure and company profile (PDFs supplied by Rajindra) ───────── */

export const heritage = { since: 1997, clients: "1500", stability: "±1 °C" };

export type Sector = "academic" | "national" | "psu" | "pharma" | "industry";
export const sectors: { key: Sector; label: string }[] = [
  { key: "academic", label: "IITs & universities" },
  { key: "national", label: "National labs & institutes" },
  { key: "psu", label: "PSU energy & steel" },
  { key: "pharma", label: "Pharma R&D" },
  { key: "industry", label: "Industry" },
];

// Reference installations from the company profile. Organisation, place and instrument only:
// the contact persons and phone numbers in that document are private and are not published.
export const installs: { org: string; place: string; use: string; sector: Sector }[] = [
  { org: "IIT Delhi, Dept. of Physics", place: "New Delhi", use: "XRD (PANalytical)", sector: "academic" },
  { org: "IIT Delhi, NRF", place: "New Delhi", use: "RTA system", sector: "academic" },
  { org: "IIT Delhi, NRF", place: "New Delhi", use: "ALD system", sector: "academic" },
  { org: "IIT Delhi, NRF", place: "New Delhi", use: "Furnace", sector: "academic" },
  { org: "IIT Delhi, NRF", place: "New Delhi", use: "Diffusion pump", sector: "academic" },
  { org: "IIT Delhi, NRF", place: "New Delhi", use: "XRD (Rigaku)", sector: "academic" },
  { org: "IIT Delhi, Textile", place: "New Delhi", use: "XRD (PANalytical)", sector: "academic" },
  { org: "IIT Delhi, Textile", place: "New Delhi", use: "XRD (Anton Paar)", sector: "academic" },
  { org: "IIT Delhi, Physics", place: "New Delhi", use: "PPMS (Quantum Design)", sector: "academic" },
  { org: "IIT Delhi, Mechanical Engg.", place: "New Delhi", use: "Laboratory cooling", sector: "academic" },
  { org: "IIT Delhi, Mechanical Engg.", place: "New Delhi", use: "Biomedical equipment", sector: "academic" },
  { org: "IIT Kanpur, Centre for Nanoscience", place: "Kanpur", use: "XRD (PANalytical)", sector: "academic" },
  { org: "IIT Kanpur, Centre for Nanoscience", place: "Kanpur", use: "SEM", sector: "academic" }, // IIT Kanpur letter, 2017
  { org: "IIT Kanpur, Centre for Nanoscience", place: "Kanpur", use: "High-temperature furnace", sector: "academic" },
  { org: "IIT (BHU), SMST", place: "Varanasi", use: "PPMS (Quantum Design)", sector: "academic" },
  { org: "IIT (BHU), SMST", place: "Varanasi", use: "18 kW X-ray generator (Rigaku)", sector: "academic" },
  { org: "IIT Roorkee", place: "Roorkee", use: "SQUID / PPMS (Quantum Design)", sector: "academic" },
  { org: "IIT Roorkee", place: "Roorkee", use: "9 kW XRD (Rigaku)", sector: "academic" },
  { org: "Thapar Institute of Engineering & Technology", place: "Patiala", use: "3 kW X-ray generator (PANalytical)", sector: "academic" },
  { org: "Thapar Institute of Engineering & Technology", place: "Patiala", use: "Magnet (GMW)", sector: "academic" },
  { org: "University of Jammu", place: "Jammu", use: "2 kW X-ray generator (Rigaku)", sector: "academic" },
  { org: "Shiv Nadar University", place: "Dadri", use: "PLD system", sector: "academic" },
  { org: "Shiv Nadar University", place: "Dadri", use: "Sputtering system", sector: "academic" },
  { org: "Shiv Nadar University", place: "Dadri", use: "Laser", sector: "academic" },
  { org: "Shiv Nadar University", place: "Dadri", use: "PPMS (Quantum Design)", sector: "academic" },
  { org: "GGS Indraprastha University, USBAS", place: "New Delhi", use: "Laboratory water chiller", sector: "academic" }, // GGSIPU certificate, 2019
  { org: "National Physical Laboratory (NPL)", place: "New Delhi", use: "XRD (PANalytical)", sector: "national" },
  { org: "National Physical Laboratory (NPL)", place: "New Delhi", use: "XRF (Rigaku)", sector: "national" },
  { org: "CSIR-IMTECH", place: "Chandigarh", use: "18 kW X-ray (Rigaku)", sector: "national" },
  { org: "AIIMS", place: "New Delhi", use: "18 kW X-ray (Rigaku)", sector: "national" },
  { org: "CBRI Roorkee", place: "Roorkee", use: "3 kW X-ray generator (Rigaku)", sector: "national" },
  { org: "National Institute of Immunology", place: "New Delhi", use: "18 kW X-ray generator (Rigaku)", sector: "national" },
  { org: "Geological Survey of India", place: "Jaipur", use: "X-ray spectrometer", sector: "national" },
  { org: "Geological Survey of India", place: "Lucknow", use: "4 kW XRF (PANalytical)", sector: "national" },
  { org: "BEL, Electronic Warfare & Avionics", place: "Bengaluru", use: "15 TR water-cooled chiller", sector: "psu" }, // BEL appreciation letter, 10 Dec 2026
  { org: "Indian Oil Corporation R&D", place: "Faridabad", use: "Mass spectrometer (Waters)", sector: "psu" },
  { org: "Indian Oil Corporation R&D", place: "Faridabad", use: "XRD (PANalytical)", sector: "psu" },
  { org: "SAIL Durgapur", place: "Durgapur", use: "4 kW XRF (Thermo Fisher)", sector: "psu" },
  { org: "SAIL Durgapur", place: "Durgapur", use: "4 kW XRF (Thermo Fisher)", sector: "psu" },
  { org: "SAIL Bhilai", place: "Bhilai", use: "4 kW XRF (Thermo Fisher)", sector: "psu" },
  { org: "SAIL Bhilai", place: "Bhilai", use: "4 kW XRF (Thermo Fisher)", sector: "psu" },
  { org: "Sun Pharmaceutical Industries, R&D Centre", place: "Gurugram", use: "XRD (PANalytical)", sector: "pharma" },
  { org: "Jubilant Generics", place: "Noida", use: "Process chiller", sector: "pharma" },
  { org: "Jubilant Generics", place: "Noida", use: "3 kW XRD (PANalytical)", sector: "pharma" },
  { org: "Gold Plus Glass Industry", place: "Roorkee", use: "XRF (Bruker)", sector: "industry" },
  { org: "Johnson Matthey India", place: "Kanpur", use: "3 kW XRF generator (Philips)", sector: "industry" },
  { org: "Johnson Matthey India", place: "Manesar", use: "4 kW XRF generator (PANalytical)", sector: "industry" },
  { org: "Ambuja Cements", place: "Rajasthan", use: "3 kW XRD generator (Philips)", sector: "industry" },
  { org: "Mitsui Kinzoku Components", place: "Sanand", use: "XRF (Rigaku)", sector: "industry" },
  { org: "Zavenir Daubert India", place: "Delhi–Jaipur Highway", use: "Paper roller cooling", sector: "industry" },
  { org: "Precision Pipes & Profiles", place: "New Delhi", use: "PVC injection", sector: "industry" },
  { org: "ArcelorMittal Nippon Steel India", place: "Surat", use: "XRF (Thermo Fisher)", sector: "industry" },
  { org: "Maruti Suzuki India", place: "Gurugram", use: "Xenon weatherometer (Suga)", sector: "industry" },
  { org: "Nuvoco Vistas Corp.", place: "—", use: "4 kW XRF generator (PANalytical)", sector: "industry" },
  { org: "JSPL", place: "Angul", use: "4 kW XRF generator (PANalytical)", sector: "industry" },
];

// Technical specifications. Updated by the company on 9 Dec 2026 (1, 2, 3 and 5 ton values; 0.3, 0.5 and 1.5 ton added).
// Dimensions are not shown, at the company's request. A value left out shows as "On request".
// 0.3-T, 0.5-T and 1.5-T: only the rated capacity is known so far (1 ton of refrigeration = 3,517 W).
// photo: the company's own photo of that size (sent 9 Dec 2026); models without one show a representative photo.
export type Model = { name: string; capacityW: number; flow?: string; pump?: string; tank?: string; weight?: string; supply?: string; photo?: string };
export const models: readonly Model[] = [
  { name: "0.3-T", capacityW: 1055, photo: "/images/models/0.3-t.webp" },
  { name: "0.5-T", capacityW: 1758, photo: "/images/models/0.5-t.webp" },
  { name: "1.0-T", capacityW: 3500, flow: "3.5", pump: "SS", tank: "25 L", weight: "Above 50 kg", supply: "230 V, 50/60 Hz", photo: "/images/models/1.0-t.webp" },
  { name: "1.5-T", capacityW: 5276, photo: "/images/models/1.5-t.webp" },
  { name: "2.0-T", capacityW: 7034, flow: "6", pump: "Gun metal / SS", tank: "45 L", weight: "60–70 kg", supply: "440 V, 50/60 Hz" },
  { name: "3.0-T", capacityW: 10551, flow: "8", pump: "Gun metal / SS", tank: "75 L", weight: "80 kg", supply: "440 V, 50/60 Hz", photo: "/images/models/3.0-t.webp" },
  { name: "RAC 5.0-T", capacityW: 18000, flow: "50", pump: "Centrifugal", tank: "75 L", weight: "150 kg", supply: "440 V, 50/60 Hz", photo: "/images/models/rac-5.0-t.webp" },
  { name: "10.0-T", capacityW: 35169, flow: "30", pump: "Gun metal / SS", tank: "100 L", weight: "450 kg", supply: "440 V, 50/60 Hz", photo: "/images/models/10.0-t.webp" },
];

/** Spec rows for a model, as shown on the site, the spec sheets and the company profile. */
export const ON_REQUEST = "On request";
export const REPRESENTATIVE_PHOTO = "/images/lab-chiller.webp";
export const modelSpecs = (m: Model): [string, string][] => [
  ["Pump flow", m.flow ? `${m.flow} L/min` : ON_REQUEST], ["Pump type", m.pump ?? ON_REQUEST], ["Tank capacity", m.tank ?? ON_REQUEST],
  ["Weight", m.weight ?? ON_REQUEST], ["Power supply", m.supply ?? ON_REQUEST],
];

export const labReasons = [
  { title: "High energy efficiency", text: "Hot gas bypass returns hot, uncondensed refrigerant through the condenser coil, so the compressor is not cycled on and off." },
  { title: "Accurate temperature", text: "PID control — proportional, integral and derivative — holds the set point precisely." },
  { title: "High quality components", text: "Every part passes strict quality control tests, for a long life even in 24/7 use." },
  { title: "Operating cost reduction", text: "Recirculating chillers save a large amount of tap water, significantly reducing laboratory costs." },
  { title: "High performance", text: "Quiet operation and low water consumption, with rapid and powerful cooling." },
] as const;

export const labApplications = ["XRD", "XRF", "ICP-MS", "ICP-OES", "AAS-GF", "Electron microscopy", "Laser", "Sputtering", "Magnet", "Rotary evaporation", "Distillation", "Injection moulding", "Packaging"] as const;

export const specialities = ["Close loop chiller", "Screw chiller, air-cooled", "Central plant", "Package unit", "Ductable unit", "Split unit", "Panel air conditioner", "Chiller accessories"] as const;

// Approximate city coordinates (lat, lon) for the installation map. No national boundary is drawn.
export const works = { name: "Greater Noida works", lat: 28.47, lon: 77.5 };
export const cityCoords: Record<string, [number, number]> = {
  "New Delhi": [28.61, 77.21], Noida: [28.54, 77.39], Gurugram: [28.46, 77.03], Faridabad: [28.41, 77.32],
  Manesar: [28.36, 76.94], Dadri: [28.55, 77.55], Roorkee: [29.87, 77.89], Patiala: [30.34, 76.39],
  Chandigarh: [30.73, 76.78], Jammu: [32.73, 74.86], Jaipur: [26.91, 75.79], Kanpur: [26.45, 80.33],
  Lucknow: [26.85, 80.95], Varanasi: [25.32, 82.97], Durgapur: [23.52, 87.31], Bhilai: [21.21, 81.38],
  Angul: [20.84, 85.1], Sanand: [22.99, 72.38], Surat: [21.17, 72.83],
};

// Spec sheets and brochure offered for download (files in /public/downloads).
// Company profile PDF is generated from this file by `node tools/make-company-profile.mjs`.
export const downloads = [
  { file: "/downloads/rajindra-company-profile.pdf", title: "Company profile", note: "6 pages · PDF" },
  { file: "/downloads/rajindra-brochure.pdf", title: "Company brochure", note: "4 pages · PDF" },
  { file: "/downloads/rajindra-spec-sheets.pdf", title: "All models — spec sheets", note: `${models.length} pages · PDF` },
] as const;
export const specSheet = (model: string) => `/downloads/spec-${model.toLowerCase().replace(/[^a-z0-9.]+/g, "-").replace(/-+$/, "")}.pdf`;

export type ClientLogo = { file: string; name: string; group: "research" | "academic" | "psu" | "industry" };
// Logos as printed in the company brochure ("Our Valuable Clients"). Permission needed before launch.
export const clientLogos: ClientLogo[] = [
  { file: "drdo", name: "DRDO", group: "research" },
  { file: "npl", name: "National Physical Laboratory", group: "research" },
  { file: "aiims", name: "AIIMS", group: "research" },
  { file: "gsi", name: "Geological Survey of India", group: "research" },
  { file: "indianoil-rd", name: "Indian Oil R&D", group: "psu" },
  { file: "bpcl", name: "Bharat Petroleum", group: "psu" },
  { file: "iit-delhi", name: "IIT Delhi", group: "academic" },
  { file: "iiser", name: "IISER Mohali", group: "academic" },
  { file: "du", name: "University of Delhi", group: "academic" },
  { file: "jnu", name: "JNU", group: "academic" },
  { file: "bhu", name: "Banaras Hindu University", group: "academic" },
  { file: "sun-pharma", name: "Sun Pharma", group: "industry" },
  { file: "torrent", name: "Torrent Pharma", group: "industry" },
  { file: "mankind", name: "Mankind Pharma", group: "industry" },
  { file: "amneal", name: "Amneal", group: "industry" },
  { file: "havells", name: "Havells", group: "industry" },
  { file: "hindustan-zinc", name: "Hindustan Zinc", group: "industry" },
  { file: "johnson-matthey", name: "Johnson Matthey", group: "industry" },
  { file: "mitsui-kinzoku", name: "Mitsui Kinzoku", group: "industry" },
  { file: "continental", name: "Continental ContiTech", group: "industry" },
  { file: "idemia", name: "IDEMIA", group: "industry" },
];

// Further clients named by the company. Logos from Wikimedia Commons (DRDO labs reuse the DRDO logo);
// IIT Delhi is in clientLogos above; IIT Palakkad is left out (no logo found). Same permission caveat as the brochure logos above.
// Already covered by a logo above, so not repeated: Sun Pharma, Torrent, Mankind, Delhi University, Mitsui Kinzoku.
export const clientNames: { name: string; place?: string; logo: string; group: ClientLogo["group"] }[] = [
  { name: "NSTL", place: "Visakhapatnam", group: "research", logo: "drdo" },
  { name: "RCI", place: "Hyderabad", group: "research", logo: "drdo" },
  { name: "SSPL", place: "Delhi", group: "research", logo: "drdo" },
  { name: "LASTEC", place: "Delhi", group: "research", logo: "drdo" },
  { name: "SF Complex (DRDO)", place: "Jagdalpur", group: "research", logo: "drdo" },
  { name: "IIT Bombay", group: "academic", logo: "iit-bombay" },
  { name: "IIT Madras", group: "academic", logo: "iit-madras" },
  { name: "IIT Kanpur", group: "academic", logo: "iit-kanpur" },
  { name: "IIT Kharagpur", group: "academic", logo: "iit-kharagpur" },
  { name: "IIT Roorkee", group: "academic", logo: "iit-roorkee" },
  { name: "IIT Guwahati", group: "academic", logo: "iit-guwahati" },
  { name: "IIT (BHU) Varanasi", group: "academic", logo: "iit-bhu" },
  { name: "IIT (ISM) Dhanbad", group: "academic", logo: "iit-ism" },
  { name: "IIT Hyderabad", group: "academic", logo: "iit-hyderabad" },
  { name: "IIT Indore", group: "academic", logo: "iit-indore" },
  { name: "IIT Gandhinagar", group: "academic", logo: "iit-gandhinagar" },
  { name: "IIT Bhubaneswar", group: "academic", logo: "iit-bhubaneswar" },
  { name: "IIT Jodhpur", group: "academic", logo: "iit-jodhpur" },
  { name: "IIT Patna", group: "academic", logo: "iit-patna" },
  { name: "IIT Ropar", group: "academic", logo: "iit-ropar" },
  { name: "IIT Mandi", group: "academic", logo: "iit-mandi" },
  { name: "IIT Tirupati", group: "academic", logo: "iit-tirupati" },
  { name: "IIT Bhilai", group: "academic", logo: "iit-bhilai" },
  { name: "IIT Goa", group: "academic", logo: "iit-goa" },
  { name: "IIT Jammu", group: "academic", logo: "iit-jammu" },
  { name: "IIT Dharwad", group: "academic", logo: "iit-dharwad" },
  { name: "IISc", place: "Bengaluru", group: "academic", logo: "iisc" },
  { name: "BEML", place: "KGF", group: "psu", logo: "beml" },
  { name: "BEML", place: "Bengaluru", group: "psu", logo: "beml" },
  { name: "HAL", place: "Bengaluru", group: "psu", logo: "hal" },
  { name: "BHEL", group: "psu", logo: "bhel" },
  { name: "BEL", place: "Bengaluru", group: "psu", logo: "bel" },
  { name: "IPCA Pharma", group: "industry", logo: "ipca" },
  { name: "Glenmark Pharma", group: "industry", logo: "glenmark" },
  { name: "Lupin", place: "Vadodara", group: "industry", logo: "lupin" },
  { name: "Maruti Suzuki", place: "Gurugram", group: "industry", logo: "maruti-suzuki" },
];

// Not shown on the site (the company asked to remove them, 9 Dec 2026). Kept so the chatbot never claims them.
export const unconfirmedClients = ["ISRO", "BARC", "Indian Air Force", "Ministry of Defence", "Ministry of Home Affairs"] as const;

// Real customer letters, quoted word for word (only the capitals of the company's name are evened out).
// Only the organisation and its department are named: the writer's name, designation, contact details,
// the letter's date and purchase order numbers are left out ("…" marks a cut).
// excerpt: one sentence of the quote, used by the chatbot.
export type Testimonial = {
  kind: string; quote: string; excerpt: string;
  org: string; dept?: string; place: string; logo?: string;
  equipment: string; supplied?: string; service?: string; inUse?: string;
};
export const testimonials: readonly Testimonial[] = [
  {
    kind: "Appreciation letter",
    quote:
      "I am writing to express our appreciation for the performance of the 15 TR Water Cooled chiller supplied by your organization M/s Rajindra Air Conditioners … in July 2025. " +
      "Since its installation and commissioning, the unit has been operating reliably and consistently meeting our cooling requirements without any issues.",
    excerpt: "Since its installation and commissioning, the unit has been operating reliably and consistently meeting our cooling requirements without any issues.",
    org: "Bharat Electronics Limited",
    dept: "TS-Avionics, Electronic Warfare & Avionics",
    place: "Bengaluru",
    logo: "/images/clients/bel.png",
    equipment: "15 TR water-cooled chiller",
    supplied: "July 2025",
  },
  {
    kind: "Certificate", // letter of 15 Mar 2019
    quote:
      "M/s Rajindra Airconditioners supplies good quality of chillers and also very good quality service. " +
      "I strongly recommend this company chillers as good as the International standard chillers for any applications. " +
      "In our laboratory we are using this chiller nearly 8 years without any maintenance.",
    excerpt: "In our laboratory we are using this chiller nearly 8 years without any maintenance.",
    org: "Guru Gobind Singh Indraprastha University",
    dept: "University School of Basic & Applied Sciences",
    place: "New Delhi",
    logo: "/images/clients/ggsipu.png", // emblem from the letterhead
    equipment: "Laboratory water chiller",
    inUse: "Nearly 8 years without any maintenance",
  },
  {
    kind: "Performance certificate", // letter of 5 Sep 2017
    quote:
      "This is to certify that we purchased closed loop water chiller unit for XRF from Rajindra Airconditioners, New Delhi in 2013 and vide our order number … dated 10.08.2016. " +
      "These systems have since then been installed and commissioned and running satisfactorily.",
    excerpt: "These systems have since then been installed and commissioned and running satisfactorily.",
    org: "Johnson Matthey Chemicals India",
    dept: "Analytical Services, Panki Works",
    place: "Kanpur",
    logo: "/images/clients/johnson-matthey.png",
    equipment: "Closed-loop water chillers for XRF",
    supplied: "2013 and 2016",
    service: "Under our annual maintenance contract",
  },
  {
    kind: "Appreciation letter", // letter of 22 Aug 2017; the letter misspells the company's name, so the quote starts after it
    quote:
      "They respond promptly on call and generally fix the problem in due course of time. So the downtime for our equipment's is minimum. " +
      "We are expecting same service in future … and wish all the best for their business in years coming ahead.",
    excerpt: "They respond promptly on call and generally fix the problem in due course of time. So the downtime for our equipment's is minimum.",
    org: "IIT Kanpur",
    dept: "Centre for Nanosciences",
    place: "Kanpur",
    logo: "/images/clients/iit-kanpur.png",
    equipment: "Chillers for XRD, SEM and a high-temperature furnace",
    service: "Annual maintenance contract since 2010",
  },
];
