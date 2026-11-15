"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ArrowUpRight, Phone } from "lucide-react";
import ConceptBar from "../ConceptBar";
import ClientLogos from "@/components/precision/ClientLogos";
import { afterSales, company, govClients, industries, products, steps } from "@/data/site";

/* Concept 2 — Blueprint. The page is a set of engineering drawing sheets:
   blueprint grid, mono labels, call-outs with leader lines, a drawing title block. */

const C = { ink: "#0b2a5b", blue: "#1f4fd8", line: "rgba(31,79,216,.18)", paper: "#f3f6fb", mark: "#ff6a1a" };

function Grid({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-0 ${className}`}
      style={{ backgroundImage: `linear-gradient(${C.line} 1px,transparent 1px),linear-gradient(90deg,${C.line} 1px,transparent 1px),linear-gradient(rgba(31,79,216,.07) 1px,transparent 1px),linear-gradient(90deg,rgba(31,79,216,.07) 1px,transparent 1px)`, backgroundSize: "80px 80px,80px 80px,16px 16px,16px 16px" }} />
  );
}

function Sheet({ no, title }: { no: string; title: string }) {
  return (
    <div className="mb-10 flex items-center gap-4 font-[family-name:var(--font-mono-c)] text-[12px] uppercase tracking-[.18em]" style={{ color: C.blue }}>
      <span className="border px-2 py-1" style={{ borderColor: C.blue }}>Sheet {no}</span>
      <span className="h-px flex-1" style={{ background: C.line }} />
      <span>{title}</span>
    </div>
  );
}

/* A call-out: dot on the part, a leader line that draws itself, and a label box. */
function Callout({ x, y, dx, label, sub, delay }: { x: string; y: string; dx: number; label: string; sub: string; delay: number }) {
  const reduce = useReducedMotion();
  const left = dx < 0;
  return (
    <div className="absolute" style={{ left: x, top: y }}>
      <motion.span className="absolute size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 bg-white" style={{ borderColor: C.mark }}
        initial={reduce ? false : { scale: 0 }} animate={{ scale: 1 }} transition={{ delay, duration: 0.3 }} />
      <motion.span className="absolute top-0 h-px origin-left" style={{ background: C.mark, width: Math.abs(dx), left: left ? dx : 0, transformOrigin: left ? "right" : "left" }}
        initial={reduce ? false : { scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: delay + 0.25, duration: 0.6, ease: [0.22, 1, 0.36, 1] }} />
      <motion.span className={`absolute -translate-y-1/2 whitespace-nowrap border bg-white px-3 py-2 font-[family-name:var(--font-mono-c)] text-[11px] uppercase tracking-[.12em] ${left ? "-translate-x-full" : ""}`}
        style={{ left: dx, borderColor: C.ink, color: C.ink }}
        initial={reduce ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: delay + 0.75, duration: 0.4 }}>
        <b className="block">{label}</b><span className="opacity-60">{sub}</span>
      </motion.span>
    </div>
  );
}

export default function Blueprint() {
  const mono = "font-[family-name:var(--font-mono-c)]";
  const display = "font-[family-name:var(--font-space)]";
  return (
    <div className={`${display} min-h-screen`} style={{ background: C.paper, color: C.ink }}>
      {/* Header as a drawing border strip */}
      <header className="sticky top-0 z-50 border-b bg-[#f3f6fb]/95 backdrop-blur" style={{ borderColor: C.ink }}>
        <div className="mx-auto flex h-[72px] max-w-[1320px] items-center justify-between gap-6 px-[clamp(16px,4vw,40px)]">
          <Image src="/images/logo.png" alt="Rajindra Air Conditioner" width={170} height={42} className="h-auto w-[150px] sm:w-[170px]" priority />
          <nav aria-label="Main" className={`hidden items-center gap-7 text-[12px] uppercase tracking-[.16em] lg:flex ${mono}`}>
            {["Products", "Applications", "Government", "Service", "Contact"].map((n) => <a key={n} href={`#${n.toLowerCase()}`} className="hover:text-[#1f4fd8]">{n}</a>)}
          </nav>
          <a href={`tel:${company.phoneTel}`} className={`hidden border px-4 py-2 text-[12px] uppercase tracking-[.14em] sm:block ${mono}`} style={{ borderColor: C.ink }}>{company.phoneDisplay}</a>
        </div>
      </header>

      {/* Hero: drawing sheet 01 */}
      <section className="relative overflow-hidden border-b" style={{ borderColor: C.ink }}>
        <Grid />
        <div className="relative mx-auto grid max-w-[1320px] gap-12 px-[clamp(16px,4vw,40px)] py-[clamp(48px,7vw,96px)] lg:grid-cols-[1fr_1.1fr]">
          <div className="flex flex-col justify-center">
            <p className={`mb-6 text-[12px] uppercase tracking-[.2em] ${mono}`} style={{ color: C.blue }}>DWG RAC-01 · Industrial water chiller · Rev 2026</p>
            <h1 className="text-[clamp(2.8rem,6.4vw,5.6rem)] font-bold leading-[.98] tracking-[-.03em]">
              Cooling,<br />engineered to<br /><span style={{ color: C.blue }}>the last degree.</span>
            </h1>
            <p className="mt-8 max-w-lg text-lg leading-relaxed opacity-75">New industrial water chillers and air conditioning systems, designed, built and tested in our own factory in Greater Noida.</p>
            <div className="mt-10 flex flex-wrap gap-3">
              <Link href="/contact/?type=quote" className="inline-flex items-center gap-2 px-6 py-4 text-sm font-semibold uppercase tracking-[.12em] text-white" style={{ background: C.ink }}>Request a quotation <ArrowRight className="size-4" aria-hidden="true" /></Link>
              <a href="#products" className="border px-6 py-4 text-sm font-semibold uppercase tracking-[.12em]" style={{ borderColor: C.ink }}>View spec sheets</a>
            </div>
          </div>

          <div className="relative">
            <div className="relative border bg-white p-6" style={{ borderColor: C.ink }}>
              <span className={`absolute -top-3 left-4 bg-[#f3f6fb] px-2 text-[11px] uppercase tracking-[.16em] ${mono}`}>Fig. 1 — General arrangement</span>
              <div className="relative">
                <Image src="/images/chiller-industrial.webp" alt="Rajindra industrial water chiller" width={1100} height={825} priority className="w-full" />
                <div className="hidden md:block">
                  <Callout x="30%" y="18%" dx={-150} label="Condenser coils" sub="Twin, top-mounted" delay={0.4} />
                  <Callout x="78%" y="22%" dx={120} label="Condenser fans" sub="Vertical discharge" delay={0.9} />
                  <Callout x="22%" y="74%" dx={-130} label="Compressors" sub="Lower bay" delay={1.4} />
                  <Callout x="62%" y="92%" dx={150} label="Steel frame" sub="Bolted base" delay={1.9} />
                </div>
              </div>
              {/* dimension line */}
              <div className={`mt-4 flex items-center gap-2 text-[11px] uppercase tracking-[.14em] ${mono}`} style={{ color: C.blue }}>
                <span className="h-3 w-px bg-current" /><span className="h-px flex-1 bg-current" /><span>Capacity · as per requirement</span><span className="h-px flex-1 bg-current" /><span className="h-3 w-px bg-current" />
              </div>
            </div>
            {/* title block */}
            <table className={`mt-4 w-full border-collapse text-[11px] uppercase tracking-[.1em] ${mono}`}>
              <tbody>
                <tr>{[["Manufacturer", "Rajindra Air Conditioner"], ["Works", "Ecotech III, Gr. Noida"]].map(([k, v]) => <td key={k} className="border px-3 py-2" style={{ borderColor: C.ink }}><span className="block opacity-50">{k}</span>{v}</td>)}</tr>
                <tr>{[["Standards", "CE · UKCA · ISO 9001:2015"], ["Registered", "MSME"]].map(([k, v]) => <td key={k} className="border px-3 py-2" style={{ borderColor: C.ink }}><span className="block opacity-50">{k}</span>{v}</td>)}</tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Clients as a schedule */}
      <section id="government" className="relative border-b bg-white" style={{ borderColor: C.ink }}>
        <div className="mx-auto max-w-[1320px] px-[clamp(16px,4vw,40px)] py-[clamp(56px,8vw,100px)]">
          <Sheet no="02" title="Schedule of institutions supplied" />
          <div className="grid gap-10 lg:grid-cols-[.8fr_1.2fr]">
            <h2 className="text-[clamp(2rem,4vw,3.2rem)] font-bold leading-[1.02] tracking-[-.02em]">In service with atomic research, defence and the Air Force.</h2>
            <table className="w-full border-collapse text-left">
              <thead className={`text-[11px] uppercase tracking-[.16em] ${mono}`} style={{ color: C.blue }}>
                <tr><th className="border-b-2 py-3 pr-4" style={{ borderColor: C.ink }}>Ref.</th><th className="border-b-2 py-3 pr-4" style={{ borderColor: C.ink }}>Institution</th><th className="hidden border-b-2 py-3 sm:table-cell" style={{ borderColor: C.ink }}>Under</th></tr>
              </thead>
              <tbody>
                {govClients.map((c) => (
                  <tr key={c.abbr} className="border-b" style={{ borderColor: C.line }}>
                    <td className={`py-4 pr-4 text-lg font-bold ${mono}`} style={{ color: C.blue }}>{c.abbr}</td>
                    <td className="py-4 pr-4 text-lg font-semibold">{c.name}</td>
                    <td className="hidden py-4 opacity-60 sm:table-cell">{c.parent}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Clients */}
      <section id="clients" className="relative border-b bg-white" style={{ borderColor: C.ink }}>
        <div className="mx-auto max-w-[1320px] px-[clamp(16px,4vw,40px)] py-[clamp(56px,8vw,100px)]">
          <Sheet no="02b" title="Client register" />
          <h2 className="mb-10 max-w-3xl text-[clamp(2rem,4vw,3.2rem)] font-bold leading-[1.02] tracking-[-.02em]">Research, government and industry clients.</h2>
          <ClientLogos />
        </div>
      </section>

      {/* Products as datasheets */}
      <section id="products" className="relative border-b" style={{ borderColor: C.ink }}>
        <Grid className="opacity-60" />
        <div className="relative mx-auto max-w-[1320px] px-[clamp(16px,4vw,40px)] py-[clamp(56px,8vw,100px)]">
          <Sheet no="03" title="Product data sheets" />
          <div className="grid gap-6 lg:grid-cols-3">
            {products.map((p, i) => (
              <motion.article key={p.slug} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }} transition={{ delay: i * 0.1, duration: 0.6 }}
                className="group flex flex-col border bg-white" style={{ borderColor: C.ink }}>
                <div className={`flex justify-between border-b px-4 py-2 text-[11px] uppercase tracking-[.14em] ${mono}`} style={{ borderColor: C.ink }}><span>DS-0{i + 1}</span><span style={{ color: C.blue }}>{p.type}</span></div>
                <div className="relative grid h-[260px] place-items-center overflow-hidden p-6">
                  <Image src={p.image} alt={p.name} width={600} height={500} className="max-h-full w-auto object-contain transition duration-500 group-hover:scale-105" />
                </div>
                <div className="flex flex-1 flex-col border-t p-6" style={{ borderColor: C.ink }}>
                  <h3 className="text-2xl font-bold tracking-[-.01em]">{p.name}</h3>
                  <p className="mt-3 text-[15px] leading-relaxed opacity-70">{p.short}</p>
                  <dl className={`mt-5 grid grid-cols-2 border-t text-[11px] uppercase tracking-[.1em] ${mono}`} style={{ borderColor: C.line }}>
                    <div className="border-r py-3 pr-3" style={{ borderColor: C.line }}><dt className="opacity-50">Application</dt><dd className="mt-1">{p.application}</dd></div>
                    <div className="py-3 pl-3"><dt className="opacity-50">Capacity</dt><dd className="mt-1">As required</dd></div>
                  </dl>
                  <Link href={`/products/${p.slug}/`} className={`mt-auto inline-flex items-center gap-2 pt-4 text-[12px] uppercase tracking-[.14em] ${mono}`} style={{ color: C.blue }}>Open data sheet <ArrowUpRight className="size-4" aria-hidden="true" /></Link>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* Process as a flow diagram */}
      <section className="border-b bg-white" style={{ borderColor: C.ink }}>
        <div className="mx-auto max-w-[1320px] px-[clamp(16px,4vw,40px)] py-[clamp(56px,8vw,100px)]">
          <Sheet no="04" title="Process flow" />
          <ol className="grid gap-4 md:grid-cols-4">
            {steps.map((s, i) => (
              <li key={s.title} className="relative border p-6" style={{ borderColor: C.ink }}>
                <span className={`text-[11px] uppercase tracking-[.16em] ${mono}`} style={{ color: C.mark }}>Step {i + 1}</span>
                <h3 className="mt-3 text-xl font-bold">{s.title}</h3>
                <p className="mt-2 text-[15px] opacity-70">{s.text}</p>
                {i < steps.length - 1 && <ArrowRight className="absolute -right-[22px] top-1/2 z-10 hidden size-5 -translate-y-1/2 bg-white md:block" style={{ color: C.blue }} aria-hidden="true" />}
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Applications + service */}
      <section id="applications" className="relative border-b" style={{ borderColor: C.ink }}>
        <Grid className="opacity-50" />
        <div className="relative mx-auto grid max-w-[1320px] gap-12 px-[clamp(16px,4vw,40px)] py-[clamp(56px,8vw,100px)] lg:grid-cols-2">
          <div>
            <Sheet no="05" title="Applications" />
            <ul className="grid grid-cols-2 border-l border-t" style={{ borderColor: C.ink }}>
              {industries.map((x) => <li key={x.title} className="border-b border-r bg-white p-5" style={{ borderColor: C.ink }}><b className="block">{x.title}</b><span className="text-sm opacity-60">{x.text}</span></li>)}
            </ul>
          </div>
          <div id="service">
            <Sheet no="06" title="After-sales" />
            <ul className={`divide-y border-y text-[13px] uppercase tracking-[.12em] ${mono}`} style={{ borderColor: C.ink }}>
              {afterSales.map((s) => <li key={s.title} className="flex justify-between gap-4 py-4" style={{ borderColor: C.line }}><span>{s.title}</span><span className="text-right normal-case tracking-normal opacity-60">{s.text}</span></li>)}
            </ul>
          </div>
        </div>
      </section>

      {/* Contact as the drawing's title block */}
      <footer id="contact" className="text-white" style={{ background: C.ink }}>
        <div className="mx-auto max-w-[1320px] px-[clamp(16px,4vw,40px)] py-[clamp(56px,8vw,96px)]">
          <h2 className="text-[clamp(2.2rem,5vw,4.4rem)] font-bold leading-none tracking-[-.03em]">Send us your specification.</h2>
          <div className={`mt-12 grid border border-white/30 text-[12px] uppercase tracking-[.12em] md:grid-cols-4 ${mono}`}>
            {[["Phone", company.phoneDisplay, `tel:${company.phoneTel}`], ["Email", company.email, `mailto:${company.email}`], ["Works", "Ecotech III, Greater Noida"], ["Office", "Jor Bagh, New Delhi"]].map(([k, v, h]) => (
              <div key={k} className="border-b border-white/30 p-5 md:border-b-0 md:border-r last:border-0">
                <span className="block text-white/50">{k}</span>
                {h ? <a href={h} className="mt-2 block normal-case tracking-normal hover:text-[#7fb0ff]">{v}</a> : <span className="mt-2 block normal-case tracking-normal">{v}</span>}
              </div>
            ))}
          </div>
          <div className="mt-10 flex flex-wrap items-center justify-between gap-4">
            <a href={`tel:${company.phoneTel}`} className="inline-flex items-center gap-2 bg-white px-6 py-4 text-sm font-semibold uppercase tracking-[.12em]" style={{ color: C.ink }}><Phone className="size-4" aria-hidden="true" /> Call the works</a>
            <span className={`text-[11px] uppercase tracking-[.16em] text-white/50 ${mono}`}>{company.founded} · DWG RAC-01 · Sheet 07 of 07</span>
          </div>
        </div>
      </footer>
      <ConceptBar current="blueprint" />
    </div>
  );
}
