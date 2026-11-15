"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Check, Download, FileText, Phone } from "lucide-react";
import ConceptBar from "../ConceptBar";
import InstallMap from "@/components/precision/InstallMap";
import ChillerSelector from "@/components/precision/ChillerSelector";
import ClientLogos from "@/components/precision/ClientLogos";
import Testimonials from "@/components/precision/Testimonials";
import {
  SHOW_SAMPLE_CONTENT, certifications, company, downloads, founder, heritage, specSheet, installs, labApplications, labReasons, models, products, sectors, specialities, type Sector,
} from "@/data/site";

/* Concept 6 — Precision. Built from the brochure and the company profile: Rajindra's chillers hold
   laboratory instruments (XRD, XRF, PPMS) at ±1 °C in IITs, national labs and steel plants.
   Signature: a live stability trace that takes a load disturbance and settles back inside the band. */

const INK = "#0a1a3f";
const CYAN = "#00a6d6"; // the brochure's cyan
const sans = "font-[family-name:var(--font-intertight)]";
const mono = "font-[family-name:var(--font-mono-c)]";
const EASE = [0.22, 1, 0.36, 1] as const;

function Up({ children, delay = 0, className = "" }: { children: React.ReactNode; delay?: number; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.div className={className} initial={reduce ? false : { opacity: 0, y: 22 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.7, delay, ease: EASE }}>
      {children}
    </motion.div>
  );
}

/* Temperature trace: steady at set point, a heat-load step at t≈35%, PID pulls it back inside ±1 °C. */
function StabilityChart() {
  const reduce = useReducedMotion();
  const W = 560, H = 230, mid = 118, band = 46; // band px = 1 °C
  const d = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 280; i++) {
      const t = i / 280;
      let dev = 0.10 * Math.sin(t * 60) + 0.05 * Math.sin(t * 143);          // normal ripple
      if (t > 0.35) { const u = (t - 0.35) * 18; dev += 0.82 * Math.exp(-u * 0.55) * Math.cos(u * 1.5); } // disturbance, damped
      pts.push(`${i === 0 ? "M" : "L"}${(t * W).toFixed(1)},${(mid - dev * band).toFixed(1)}`);
    }
    return pts.join(" ");
  }, []);
  return (
    <figure className="rounded-2xl border border-[#d9e1ee] bg-white p-5 shadow-[0_30px_60px_-40px_rgba(10,26,63,.5)]">
      <figcaption className={`flex items-center justify-between text-[11px] uppercase tracking-[.14em] text-[#5b6780] ${mono}`}>
        <span>Outlet water temperature</span>
        <span className="flex items-center gap-2"><i className="size-2 animate-pulse rounded-full bg-emerald-500" />PID control</span>
      </figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} className="mt-3 w-full" role="img" aria-label="Chart: outlet temperature stays within plus or minus 1 degree Celsius of the set point, and returns to it after a heat load is applied.">
        <rect x="0" y={mid - band} width={W} height={band * 2} fill={CYAN} opacity=".09" />
        {[mid - band, mid + band].map((y) => <line key={y} x1="0" x2={W} y1={y} y2={y} stroke={CYAN} strokeDasharray="5 5" strokeWidth="1" />)}
        <line x1="0" x2={W} y1={mid} y2={mid} stroke="#c5cfdf" strokeWidth="1" />
        <line x1={W * 0.35} x2={W * 0.35} y1="14" y2={H - 8} stroke="#f59e0b" strokeDasharray="3 4" strokeWidth="1" />
        <text x={W * 0.35 + 8} y="24" fontSize="11" fill="#b45309" fontFamily="monospace">heat load applied</text>
        <text x="6" y={mid - band - 6} fontSize="11" fill={CYAN} fontFamily="monospace">+1 °C</text>
        <text x="6" y={mid + band + 15} fontSize="11" fill={CYAN} fontFamily="monospace">−1 °C</text>
        <text x={W - 6} y={mid - 6} fontSize="11" fill="#5b6780" fontFamily="monospace" textAnchor="end">set point</text>
        <motion.path d={d} fill="none" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round"
          initial={reduce ? false : { pathLength: 0 }} animate={{ pathLength: 1 }}
          transition={reduce ? undefined : { duration: 5, ease: "linear", repeat: Infinity, repeatDelay: 2.2 }} />
      </svg>
      <p className="mt-2 text-sm text-[#5b6780]">Temperature stability <b className="text-[#0a1a3f]">±1 °C</b> on every model. Illustration of the control behaviour.</p>
    </figure>
  );
}

function ReferenceExplorer() {
  const [sector, setSector] = useState<Sector | "all">("all");
  const [showAll, setShowAll] = useState(false);
  const list = sector === "all" ? installs : installs.filter((i) => i.sector === sector);
  const shown = showAll ? list : list.slice(0, 10);
  const count = (k: Sector) => installs.filter((i) => i.sector === k).length;
  const chip = (active: boolean) => `rounded-full border px-4 py-2 text-sm font-medium transition ${active ? "border-[#0a1a3f] bg-[#0a1a3f] text-white" : "border-[#d9e1ee] bg-white hover:border-[#0a1a3f]"}`;
  return (
    <div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter installations by sector">
        <button type="button" className={chip(sector === "all")} aria-pressed={sector === "all"} onClick={() => { setSector("all"); setShowAll(false); }}>All <span className="opacity-60">{installs.length}</span></button>
        {sectors.map((s) => (
          <button key={s.key} type="button" className={chip(sector === s.key)} aria-pressed={sector === s.key} onClick={() => { setSector(s.key); setShowAll(false); }}>
            {s.label} <span className="opacity-60">{count(s.key)}</span>
          </button>
        ))}
      </div>
      <div className="mt-6 overflow-hidden rounded-2xl border border-[#d9e1ee] bg-white">
        <div className={`hidden grid-cols-[1.4fr_.7fr_1fr] gap-4 border-b border-[#d9e1ee] bg-[#f3f6fb] px-5 py-3 text-[11px] uppercase tracking-[.14em] text-[#5b6780] sm:grid ${mono}`}>
          <span>Organisation</span><span>Place</span><span>Chiller cools</span>
        </div>
        <ul aria-live="polite">
          <AnimatePresence initial={false} mode="popLayout">
            {shown.map((r, i) => (
              <motion.li key={`${sector}-${r.org}-${r.use}-${i}`} layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25, delay: Math.min(i, 10) * 0.02 }}
                className="grid gap-x-4 gap-y-0.5 border-b border-[#eef2f8] px-5 py-3.5 last:border-0 sm:grid-cols-[1.4fr_.7fr_1fr]">
                <span className="font-semibold">{r.org}</span>
                <span className="text-[#5b6780]">{r.place}</span>
                <span className={`text-[13px] ${mono}`} style={{ color: "#0b6f92" }}>{r.use}</span>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      </div>
      {list.length > 10 && (
        <button type="button" onClick={() => setShowAll((v) => !v)} className="mt-4 font-semibold underline underline-offset-4" style={{ color: INK }}>
          {showAll ? "Show fewer" : `Show all ${list.length}`}
        </button>
      )}
    </div>
  );
}

function ModelPicker() {
  const [i, setI] = useState(1);
  const m = models[i];
  const max = models[models.length - 1].capacityW;
  const rows: [string, string][] = [
    ["Cooling capacity", `${m.capacityW.toLocaleString("en-IN")} W`], ["Temperature stability", "±1 °C"], ["Control", "Digital"],
    ["Pump flow", `${m.flow} L/min`], ["Pump type", m.pump], ["Tank capacity", m.tank], ["Dimensions (cm)", m.size], ["Weight", `${m.weight} kg`], ["Power supply", m.supply],
  ];
  return (
    <div className="grid gap-8 lg:grid-cols-[.9fr_1.1fr]">
      <div>
        <div role="tablist" aria-label="Chiller models" className="grid grid-cols-5 gap-2">
          {models.map((x, k) => (
            <button key={x.name} role="tab" aria-selected={k === i} onClick={() => setI(k)}
              className={`rounded-xl border px-2 py-3 text-center text-sm font-semibold transition ${k === i ? "border-[#00a6d6] bg-[#00a6d6] text-white" : "border-white/15 bg-white/5 text-white hover:border-white/40"}`}>
              {x.name.replace("RAC ", "")}
            </button>
          ))}
        </div>
        <div className="mt-8">
          <p className={`text-[11px] uppercase tracking-[.16em] text-white/50 ${mono}`}>Cooling capacity</p>
          <AnimatePresence mode="wait">
            <motion.p key={m.name} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.25 }}
              className="mt-1 text-[clamp(3rem,7vw,5.5rem)] font-bold leading-none tracking-[-.03em] tabular-nums">
              {(m.capacityW / 1000).toFixed(1)}<span className="ml-2 text-2xl font-medium text-white/60">kW</span>
            </motion.p>
          </AnimatePresence>
          <div className="mt-5 h-2 overflow-hidden rounded-full bg-white/10"><motion.div className="h-full rounded-full" style={{ background: CYAN }} animate={{ width: `${(m.capacityW / max) * 100}%` }} transition={{ duration: 0.6, ease: EASE }} /></div>
          <p className="mt-6 max-w-sm text-white/60">Model {m.name}. Larger and custom capacities are built to requirement.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href={`/contact/?type=quote&note=${encodeURIComponent(`Quotation for model ${m.name}`)}`} className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3.5 font-semibold" style={{ color: INK }}>Ask for a price on {m.name} <ArrowRight className="size-4" aria-hidden="true" /></Link>
            <a href={specSheet(m.name)} download className="inline-flex items-center gap-2 rounded-full border border-white/30 px-6 py-3.5 font-semibold"><Download className="size-4" aria-hidden="true" />Spec sheet</a>
          </div>
        </div>
      </div>
      <dl className="overflow-hidden rounded-2xl border border-white/12 bg-white/[.04]">
        {rows.map(([k, v]) => (
          <div key={k} className="flex items-baseline justify-between gap-4 border-b border-white/10 px-5 py-3.5 last:border-0">
            <dt className="text-white/55">{k}</dt>
            <AnimatePresence mode="wait">
              <motion.dd key={`${m.name}-${k}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }} className={`text-right text-[15px] ${mono}`}>{v}</motion.dd>
            </AnimatePresence>
          </div>
        ))}
      </dl>
    </div>
  );
}

export default function Precision() {
  const H2 = "text-[clamp(2rem,4.2vw,3.4rem)] font-bold leading-[1.04] tracking-[-.025em]";
  const kicker = `text-[12px] uppercase tracking-[.18em] ${mono}`;
  const wrap = "mx-auto max-w-[1240px] px-[clamp(16px,4vw,32px)]";
  return (
    <div className={`${sans} min-h-screen bg-[#f6f8fc]`} style={{ color: INK }}>
      <header className="sticky top-0 z-50 border-b border-[#d9e1ee] bg-white/90 backdrop-blur-xl">
        <div className={`${wrap} flex h-[72px] items-center justify-between gap-6`}>
          <Image src="/images/logo.png" alt="Rajindra Air Conditioner" width={176} height={43} priority className="h-auto w-[150px] sm:w-[176px]" />
          <nav aria-label="Main" className="hidden gap-8 text-[15px] font-medium lg:flex">
            {[["Find a chiller", "#selector"], ["Clients", "#clients"], ["Installations", "#installations"], ["Models", "#models"], ["Applications", "#applications"], ["Downloads", "#downloads"]].map(([n, h]) => <a key={n} href={h} className="hover:text-[#00a6d6]">{n}</a>)}
          </nav>
          <a href={`tel:${company.phoneTel}`} className="hidden items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-white sm:inline-flex" style={{ background: INK }}><Phone className="size-4" aria-hidden="true" />{company.phoneDisplay}</a>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-[#d9e1ee] bg-white">
        <div aria-hidden="true" className="absolute inset-0 opacity-60" style={{ backgroundImage: "radial-gradient(#c9d4e6 1px, transparent 1px)", backgroundSize: "22px 22px", maskImage: "linear-gradient(to bottom, #000, transparent 85%)" }} />
        <div className={`${wrap} relative grid items-center gap-12 py-[clamp(48px,7vw,96px)] lg:grid-cols-[1.05fr_.95fr]`}>
          <Up>
            <p className={kicker} style={{ color: CYAN }}>Manufacturer since {heritage.since} · Greater Noida</p>
            <h1 className="mt-5 text-[clamp(2.7rem,6vw,5rem)] font-bold leading-[1] tracking-[-.035em]">
              Held at the set point,<br /><span style={{ color: CYAN }}>within ±1 °C.</span>
            </h1>
            <p className="mt-7 max-w-xl text-lg leading-relaxed text-[#4a5670]">
              Rajindra builds recirculating water chillers for laboratory instruments and industry. They cool XRD, XRF and PPMS systems at IITs, national laboratories and steel plants across India.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link href="/contact/?type=quote" className="inline-flex items-center gap-2 rounded-full px-7 py-4 font-semibold text-white" style={{ background: INK }}>Get a quotation <ArrowRight className="size-4" aria-hidden="true" /></Link>
              <a href="#installations" className="rounded-full border border-[#c5cfdf] bg-white px-7 py-4 font-semibold hover:border-[#0a1a3f]">See {installs.length} installations</a>
            </div>
            <dl className="mt-12 grid max-w-xl grid-cols-3 gap-6 border-t border-[#d9e1ee] pt-6">
              {[[String(heritage.since), "Manufacturing since"], [`${heritage.clients}`, "Clients in India & overseas"], [heritage.stability, "Temperature stability"]].map(([n, l]) => (
                <div key={l}><dt className="sr-only">{l}</dt><dd className="text-[clamp(1.6rem,3vw,2.4rem)] font-bold tracking-[-.02em] tabular-nums">{n}</dd><p className="mt-1 text-sm text-[#5b6780]">{l}</p></div>
              ))}
            </dl>
          </Up>
          <Up delay={0.15} className="relative">
            <div className="grid grid-cols-[.8fr_1fr] items-end gap-4">
              <motion.div animate={{ y: [0, -8, 0] }} transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }} className="rounded-2xl border border-[#d9e1ee] bg-white p-4">
                <Image src="/images/lab-chiller.webp" alt="Rajindra recirculating water chiller on castor wheels" width={525} height={682} priority className="w-full" />
              </motion.div>
              <div className="grid gap-4">
                <div className="rounded-2xl border border-[#d9e1ee] bg-white p-3"><Image src="/images/lab-chiller-steel.webp" alt="Stainless steel chiller" width={393} height={515} className="mx-auto h-[150px] w-auto" /></div>
                <div className="rounded-2xl p-5 text-white" style={{ background: INK }}>
                  <p className={`text-[11px] uppercase tracking-[.16em] text-white/55 ${mono}`}>Range</p>
                  <p className="mt-1 text-2xl font-bold">3.5 – 35 kW</p>
                  <p className="text-sm text-white/65">Five standard models, custom on request</p>
                </div>
              </div>
            </div>
            <div className="mt-4"><StabilityChart /></div>
          </Up>
        </div>
      </section>

      {/* Selector */}
      <section id="selector" className={`${wrap} scroll-mt-24 pt-[clamp(64px,9vw,120px)]`}>
        <Up className="mb-10 grid items-end gap-6 lg:grid-cols-[1fr_.8fr]">
          <div>
            <p className={kicker} style={{ color: CYAN }}>Find your chiller</p>
            <h2 className={`${H2} mt-4`}>Which model does your instrument need?</h2>
          </div>
          <p className="text-lg text-[#4a5670]">Choose the instrument and enter its heat load. We suggest a model and show where we already cool the same instrument.</p>
        </Up>
        <Up><ChillerSelector /></Up>
      </section>

      {/* Installations */}
      <section id="installations" className={`${wrap} scroll-mt-24 py-[clamp(64px,9vw,120px)]`}>
        <Up className="mb-10 grid items-end gap-6 lg:grid-cols-[1fr_.8fr]">
          <div>
            <p className={kicker} style={{ color: CYAN }}>Reference installations</p>
            <h2 className={`${H2} mt-4`}>Where our chillers are running</h2>
          </div>
          <p className="text-lg text-[#4a5670]">{installs.length} installations from our reference list, by organisation and the instrument each chiller cools. Contact details for references are shared on request.</p>
        </Up>
        <Up><InstallMap /></Up>
        <Up className="mt-14"><h3 className="mb-5 text-2xl font-bold">Full reference list</h3><ReferenceExplorer /></Up>
      </section>

      {/* Clients */}
      <section id="clients" className="scroll-mt-24 border-y border-[#d9e1ee] bg-white">
        <div className={`${wrap} py-[clamp(64px,9vw,120px)]`}>
          <Up className="mb-10 grid items-end gap-6 lg:grid-cols-[1fr_.8fr]">
            <div>
              <p className={kicker} style={{ color: CYAN }}>Our valuable clients</p>
              <h2 className={`${H2} mt-4`}>Trusted by research, government and industry</h2>
            </div>
            <p className="text-lg text-[#4a5670]">From DRDO and national laboratories to IITs, PSUs and pharma — {heritage.clients} clients across India and overseas.</p>
          </Up>
          <ClientLogos />
        </div>
      </section>

      {/* Models */}
      <section id="models" className="scroll-mt-24 text-white" style={{ background: INK }}>
        <div className={`${wrap} py-[clamp(64px,9vw,120px)]`}>
          <Up className="mb-12">
            <p className={kicker} style={{ color: "#5fd4f4" }}>Technical specifications</p>
            <h2 className={`${H2} mt-4`}>Choose a model</h2>
          </Up>
          <Up><ModelPicker /></Up>
        </div>
      </section>

      {/* Downloads */}
      <section id="downloads" className={`${wrap} scroll-mt-24 pt-[clamp(64px,9vw,120px)]`}>
        <Up className="mb-8"><p className={kicker} style={{ color: CYAN }}>Downloads</p><h2 className={`${H2} mt-4`}>Brochure and spec sheets</h2></Up>
        <div className="grid gap-4 md:grid-cols-2">
          {downloads.map((d, i) => (
            <Up key={d.file} delay={i * 0.06}>
              <a href={d.file} download className="group flex items-center gap-5 rounded-2xl border border-[#d9e1ee] bg-white p-6 transition hover:border-[#00a6d6]">
                <span className="grid size-14 shrink-0 place-items-center rounded-xl bg-[#fde8e8] text-[#b42318]"><FileText className="size-7" aria-hidden="true" /></span>
                <span className="flex-1"><b className="block text-lg">{d.title}</b><span className="text-[#5b6780]">{d.note}</span></span>
                <Download className="size-5 transition group-hover:translate-y-0.5" style={{ color: CYAN }} aria-hidden="true" />
              </a>
            </Up>
          ))}
        </div>
        <Up className="mt-6">
          <p className="mb-3 font-semibold">Single-model spec sheets</p>
          <div className="flex flex-wrap gap-2">
            {models.map((m) => (
              <a key={m.name} href={specSheet(m.name)} download className="inline-flex items-center gap-2 rounded-full border border-[#c5cfdf] bg-white px-4 py-2 text-sm font-medium hover:border-[#0a1a3f]">
                <Download className="size-3.5" aria-hidden="true" />{m.name}
              </a>
            ))}
          </div>
        </Up>
      </section>

      {/* Applications + reasons */}
      <section id="applications" className={`${wrap} scroll-mt-24 py-[clamp(64px,9vw,120px)]`}>
        <div className="grid gap-14 lg:grid-cols-[.9fr_1.1fr]">
          <Up>
            <p className={kicker} style={{ color: CYAN }}>Application areas</p>
            <h2 className={`${H2} mt-4`}>Analytical, medical and industrial use</h2>
            <p className="mt-5 text-lg text-[#4a5670]">Water is precious, and most water used as a coolant in laboratories is never recycled. Our recirculating chillers give instruments accurate, constant cooling and stop tap water going to waste.</p>
            <ul className="mt-8 flex flex-wrap gap-2">
              {labApplications.map((a, i) => (
                <motion.li key={a} initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: i * 0.03 }}
                  className={`rounded-full border border-[#c5cfdf] bg-white px-4 py-2 text-sm ${mono}`}>{a}</motion.li>
              ))}
            </ul>
          </Up>
          <div>
            <Up><h3 className="text-xl font-bold">5 good reasons to choose Rajindra water chillers</h3></Up>
            <ol className="mt-6 grid gap-3">
              {labReasons.map((r, i) => (
                <li key={r.title} className="list-none">
                  <Up delay={i * 0.06} className="grid grid-cols-[44px_1fr] gap-4 rounded-2xl border border-[#d9e1ee] bg-white p-5">
                    <span className={`grid size-11 place-items-center rounded-xl text-sm font-bold text-white ${mono}`} style={{ background: CYAN }} aria-hidden="true">{i + 1}</span>
                    <span><b className="block text-lg">{r.title}</b><span className="text-[#4a5670]">{r.text}</span></span>
                  </Up>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* Full range */}
      <section id="range" className="scroll-mt-24 border-y border-[#d9e1ee] bg-white">
        <div className={`${wrap} py-[clamp(64px,9vw,120px)]`}>
          <Up className="mb-10"><p className={kicker} style={{ color: CYAN }}>Full range</p><h2 className={`${H2} mt-4`}>From a 1-ton lab chiller to a central plant</h2></Up>
          <div className="grid gap-5 md:grid-cols-3">
            {products.map((p, i) => (
              <Up key={p.slug} delay={i * 0.08}>
                <Link href={`/products/${p.slug}/`} className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#d9e1ee] bg-[#f6f8fc] transition hover:border-[#00a6d6]">
                  <div className="h-[220px] overflow-hidden bg-white p-5"><Image src={p.image} alt={p.name} width={500} height={400} className="h-full w-full object-contain transition duration-500 group-hover:scale-105" /></div>
                  <div className="p-6"><h3 className="text-xl font-bold">{p.name}</h3><p className="mt-2 text-[#4a5670]">{p.short}</p></div>
                </Link>
              </Up>
            ))}
          </div>
          <Up className="mt-10">
            <p className="mb-4 font-semibold">Also a specialist in</p>
            <ul className="grid gap-x-8 gap-y-3 sm:grid-cols-2 lg:grid-cols-4">
              {specialities.map((s) => <li key={s} className="flex items-center gap-2.5"><Check className="size-4 shrink-0" style={{ color: CYAN }} aria-hidden="true" />{s}</li>)}
            </ul>
          </Up>
        </div>
      </section>

      {/* Testimonials (sample content in the demo) */}
      {SHOW_SAMPLE_CONTENT && (
        <section id="reviews" className={`${wrap} scroll-mt-24 pt-[clamp(64px,9vw,120px)]`}>
          <Up className="mb-10"><p className={kicker} style={{ color: CYAN }}>What our clients say</p><h2 className={`${H2} mt-4`}>Running in labs and plants every day</h2></Up>
          <Up><Testimonials /></Up>
        </section>
      )}

      {/* About */}
      <section id="about" className={`${wrap} scroll-mt-24 grid items-center gap-12 py-[clamp(64px,9vw,120px)] md:grid-cols-[300px_1fr]`}>
        <Up><Image src={founder.photo} alt={`${founder.name}, CEO`} width={600} height={759} className="aspect-[4/5] w-full rounded-2xl object-cover" /></Up>
        <Up delay={0.1}>
          <p className={kicker} style={{ color: CYAN }}>About us</p>
          <h2 className={`${H2} mt-4`}>Manufacturing chillers since {heritage.since}</h2>
          <p className="mt-5 text-lg leading-relaxed text-[#4a5670]">Rajindra Airconditioners was incorporated in 1997. We manufacture, supply and export industrial water chillers and commercial air conditioning systems, known for hassle-free performance, long service life, easy installation and low cost of maintenance.</p>
          <p className="mt-4 leading-relaxed text-[#4a5670]">Under the guidance of Mr. Manoj Gupta, CEO, a team of experienced professionals follows strict quality management so that every chiller meets international standards, backed by after-sales service for {heritage.clients} clients across India and overseas.</p>
          <div className="mt-8 flex flex-wrap items-center gap-4">{certifications.map((c) => <Image key={c.name} src={c.src} alt={c.name} width={70} height={56} className="h-12 w-auto rounded-lg border border-[#d9e1ee] bg-white p-1.5" />)}</div>
        </Up>
      </section>

      <footer className="text-white" style={{ background: INK }}>
        <div className={`${wrap} py-[clamp(56px,8vw,96px)]`}>
          <h2 className="text-[clamp(2.2rem,5vw,4rem)] font-bold leading-[1.02] tracking-[-.03em]">Tell us the instrument.<br /><span style={{ color: "#5fd4f4" }}>We&apos;ll size the chiller.</span></h2>
          <div className="mt-10 flex flex-wrap items-center gap-5">
            <a href={`tel:${company.phoneTel}`} className="inline-flex items-center gap-3 rounded-full bg-white px-7 py-4 text-lg font-bold" style={{ color: INK }}><Phone className="size-5" aria-hidden="true" />{company.phoneDisplay}</a>
            <a href={`mailto:${company.email}`} className="text-lg text-white/80 underline underline-offset-4">{company.email}</a>
          </div>
          <div className="mt-12 grid gap-6 border-t border-white/15 pt-8 text-sm text-white/65 md:grid-cols-3">
            <p><b className="block text-white">Works</b>{company.factory}</p>
            <p><b className="block text-white">Office</b>{company.office}</p>
            <p><b className="block text-white">Hours</b>{company.hours}<br />{company.founded}</p>
          </div>
        </div>
      </footer>
      <ConceptBar current="precision" />
    </div>
  );
}
