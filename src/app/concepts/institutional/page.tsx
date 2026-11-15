"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { Atom, FileText, FlaskConical, GraduationCap, Landmark, Plane, Rocket, ShieldCheck } from "lucide-react";
import ConceptBar from "../ConceptBar";
import ClientLogos from "@/components/precision/ClientLogos";
import { afterSales, certifications, company, documents, govClients, procurement, products } from "@/data/site";

/* Concept 5 — Institutional. Credentials first, written for a procurement officer:
   serif headings, navy and a restrained gold rule, tables, documents, no decoration. */

const NAVY = "#0b1f44";
const GOLD = "#b08a3e";
const serif = "font-[family-name:var(--font-sourceserif)]";
const ICONS = { Atom, FlaskConical, GraduationCap, Landmark, Plane, Rocket };

function Fade({ children, delay = 0, className = "" }: { children: React.ReactNode; delay?: number; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.div className={className} initial={reduce ? false : { opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}>
      {children}
    </motion.div>
  );
}

function Title({ kicker, children }: { kicker: string; children: React.ReactNode }) {
  return (
    <Fade className="mb-10">
      <p className="text-[12px] font-semibold uppercase tracking-[.2em]" style={{ color: GOLD }}>{kicker}</p>
      <h2 className={`${serif} mt-3 text-[clamp(1.9rem,3.6vw,2.8rem)] font-semibold leading-tight`} style={{ color: NAVY }}>{children}</h2>
      <span className="mt-5 block h-[2px] w-16" style={{ background: GOLD }} />
    </Fade>
  );
}

export default function Institutional() {
  return (
    <div className="min-h-screen bg-white font-sans text-[#1b2433]">
      {/* Credential ribbon */}
      <div className="text-[13px] text-white" style={{ background: NAVY }}>
        <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-2 px-[clamp(16px,4vw,32px)] py-2">
          <span>Supplier to atomic research, defence, Air Force, IITs and the Ministry of Home Affairs</span>
          <span className="hidden md:inline">MSME · ISO 9001:2015 · CE · UKCA</span>
        </div>
      </div>
      <header className="sticky top-0 z-50 border-b bg-white/95 backdrop-blur" style={{ borderColor: "#e3e6ec" }}>
        <div className="mx-auto flex max-w-[1240px] items-center justify-between gap-6 px-[clamp(16px,4vw,32px)] py-4">
          <Image src="/images/logo.png" alt="Rajindra Air Conditioner" width={190} height={47} className="h-auto w-[160px] sm:w-[190px]" priority />
          <nav aria-label="Main" className="hidden gap-8 text-[15px] font-medium lg:flex" style={{ color: NAVY }}>
            {[["Institutions", "#institutions"], ["Vendor details", "#vendor"], ["Products", "#products"], ["Documents", "#documents"], ["Contact", "#contact"]].map(([n, h]) => <a key={n} href={h} className="hover:underline hover:underline-offset-8">{n}</a>)}
          </nav>
          <Link href="/contact/?type=tender" className="px-5 py-2.5 text-sm font-semibold text-white" style={{ background: NAVY }}>Tender enquiry</Link>
        </div>
      </header>

      {/* Hero: statement + credentials panel */}
      <section className="border-b" style={{ borderColor: "#e3e6ec", background: "linear-gradient(180deg,#fff,#f5f7fb)" }}>
        <div className="mx-auto grid max-w-[1240px] gap-12 px-[clamp(16px,4vw,32px)] py-[clamp(48px,7vw,96px)] lg:grid-cols-[1.15fr_.85fr]">
          <Fade>
            <p className="text-[12px] font-semibold uppercase tracking-[.2em]" style={{ color: GOLD }}>Manufacturer · Greater Noida, Uttar Pradesh</p>
            <h1 className={`${serif} mt-5 text-[clamp(2.4rem,5vw,4rem)] font-semibold leading-[1.08]`} style={{ color: NAVY }}>
              Industrial cooling for India&apos;s national institutions.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-[#4b5563]">Rajindra Air Conditioner designs, manufactures and supplies new industrial water chillers and air conditioning systems for government, defence, research and industrial buyers.</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <a href="#vendor" className="px-6 py-3.5 font-semibold text-white" style={{ background: NAVY }}>Vendor details</a>
              <a href="#documents" className="border px-6 py-3.5 font-semibold" style={{ borderColor: NAVY, color: NAVY }}>Certificates &amp; documents</a>
            </div>
            <div className="mt-12 flex flex-wrap items-center gap-5">
              {certifications.slice(0, 4).map((c) => <Image key={c.name} src={c.src} alt={c.name} width={80} height={60} className="h-12 w-auto object-contain" />)}
            </div>
          </Fade>
          <Fade delay={0.15}>
            <div id="institutions" className="border bg-white shadow-[0_30px_60px_-40px_rgba(11,31,68,.45)]" style={{ borderColor: "#e3e6ec" }}>
              <div className="flex items-center gap-3 px-6 py-4 text-white" style={{ background: NAVY }}>
                <ShieldCheck className="size-5" style={{ color: "#e7c77f" }} aria-hidden="true" />
                <p className={`${serif} text-lg font-semibold`}>Institutions supplied</p>
              </div>
              <ul className="divide-y" style={{ borderColor: "#e3e6ec" }}>
                {govClients.map((c, i) => {
                  const I = ICONS[c.icon];
                  return (
                    <motion.li key={c.abbr} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 + i * 0.08 }} className="flex items-center gap-4 px-6 py-4">
                      <I className="size-6 shrink-0" style={{ color: NAVY }} strokeWidth={1.6} aria-hidden="true" />
                      <span className="min-w-0"><b className="block" style={{ color: NAVY }}>{c.abbr} — {c.name}</b><span className="text-sm text-[#6b7280]">{c.parent}</span></span>
                    </motion.li>
                  );
                })}
              </ul>
            </div>
          </Fade>
        </div>
      </section>

      {/* Clients */}
      <section id="clients" className="border-b" style={{ borderColor: "#e3e6ec" }}>
        <div className="mx-auto max-w-[1240px] px-[clamp(16px,4vw,32px)] py-[clamp(56px,8vw,104px)]">
          <Title kicker="Our valuable clients">Research, government and industry</Title>
          <ClientLogos />
        </div>
      </section>

      {/* Vendor details */}
      <section id="vendor" className="mx-auto grid max-w-[1240px] gap-12 px-[clamp(16px,4vw,32px)] py-[clamp(56px,8vw,104px)] lg:grid-cols-[1.3fr_.7fr]">
        <div>
          <Title kicker="Vendor registration">Firm details</Title>
          <Fade>
            <table className="w-full border text-left text-[15px]" style={{ borderColor: "#e3e6ec" }}>
              <tbody>
                {procurement.map((r) => (
                  <tr key={r.label} className="border-b align-top" style={{ borderColor: "#e3e6ec" }}>
                    <th scope="row" className="w-[40%] bg-[#f5f7fb] px-5 py-3.5 font-semibold" style={{ color: NAVY }}>{r.label}</th>
                    <td className="px-5 py-3.5">{r.fillIn ? <span className="fill-in">{r.value}</span> : r.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Fade>
        </div>
        <Fade delay={0.1} className="self-start border border-[#e3e6ec] p-7">
          <p className={`${serif} text-xl font-semibold`} style={{ color: NAVY }}>Supply process</p>
          <ol className="mt-5 space-y-4">
            {["Specification & technical offer", "Design & engineering", "In-house manufacturing", "Quality testing", "Delivery & installation", "Warranty & after-sales"].map((s, i) => (
              <li key={s} className="flex gap-4"><span className={`${serif} w-6 shrink-0 text-xl font-semibold`} style={{ color: GOLD }}>{i + 1}</span><span className="pt-0.5">{s}</span></li>
            ))}
          </ol>
        </Fade>
      </section>

      {/* Products table */}
      <section id="products" className="bg-[#f5f7fb]">
        <div className="mx-auto max-w-[1240px] px-[clamp(16px,4vw,32px)] py-[clamp(56px,8vw,104px)]">
          <Title kicker="Products">Industrial water chillers</Title>
          <div className="grid gap-6 md:grid-cols-3">
            {products.map((p, i) => (
              <Fade key={p.slug} delay={i * 0.08} className="flex flex-col border border-[#e3e6ec] bg-white">
                <div className="grid h-[220px] place-items-center border-b p-5" style={{ borderColor: "#e3e6ec" }}><Image src={p.image} alt={p.name} width={500} height={400} className="max-h-full w-auto object-contain" /></div>
                <div className="flex flex-1 flex-col p-6">
                  <h3 className={`${serif} text-2xl font-semibold`} style={{ color: NAVY }}>{p.name}</h3>
                  <dl className="mt-4 grid gap-2 text-[14px]">
                    <div className="flex justify-between gap-3 border-b pb-2" style={{ borderColor: "#e3e6ec" }}><dt className="text-[#6b7280]">Type</dt><dd className="text-right font-medium">{p.type}</dd></div>
                    <div className="flex justify-between gap-3 border-b pb-2" style={{ borderColor: "#e3e6ec" }}><dt className="text-[#6b7280]">Application</dt><dd className="text-right font-medium">{p.application}</dd></div>
                    <div className="flex justify-between gap-3"><dt className="text-[#6b7280]">Capacity</dt><dd className="text-right font-medium">As per requirement</dd></div>
                  </dl>
                  <Link href={`/products/${p.slug}/`} className="mt-auto pt-6 text-sm font-semibold underline underline-offset-4" style={{ color: NAVY }}>Product details</Link>
                </div>
              </Fade>
            ))}
          </div>
        </div>
      </section>

      {/* Documents + after-sales */}
      <section id="documents" className="mx-auto grid max-w-[1240px] gap-12 px-[clamp(16px,4vw,32px)] py-[clamp(56px,8vw,104px)] lg:grid-cols-2">
        <div>
          <Title kicker="Downloads">Certificates &amp; documents</Title>
          <ul className="divide-y border-y" style={{ borderColor: "#e3e6ec" }}>
            {documents.map((d) => (
              <li key={d} className="flex items-center justify-between gap-4 py-4">
                <span className="flex items-center gap-3"><FileText className="size-5 text-[#b42318]" aria-hidden="true" />{d}</span>
                <span className="fill-in">Add PDF</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <Title kicker="After-sales">Support after delivery</Title>
          <ul className="grid gap-4 sm:grid-cols-2">
            {afterSales.map((s) => <li key={s.title} className="border-l-2 pl-4" style={{ borderColor: GOLD }}><b className="block" style={{ color: NAVY }}>{s.title}</b><span className="text-sm text-[#6b7280]">{s.text}</span></li>)}
          </ul>
        </div>
      </section>

      <footer id="contact" className="text-[#c7d2e8]" style={{ background: NAVY }}>
        <div className="mx-auto grid max-w-[1240px] gap-10 px-[clamp(16px,4vw,32px)] py-16 md:grid-cols-3">
          <div>
            <Image src="/images/logo-white.png" alt="Rajindra Air Conditioner" width={180} height={44} className="h-auto w-[180px]" />
            <p className="mt-5 text-sm">{company.founded}. All rights reserved.<br />Last updated: {company.lastUpdated}</p>
          </div>
          <address className="not-italic text-sm leading-relaxed"><b className="block text-white">Factory</b>{company.factory}<b className="mt-4 block text-white">Office</b>{company.office}</address>
          <div className="text-sm">
            <b className="block text-white">Tenders &amp; orders</b>
            <a href={`tel:${company.phoneTel}`} className={`${serif} mt-1 block text-2xl font-semibold text-white`}>{company.phoneDisplay}</a>
            <a href={`mailto:${company.email}`} className="mt-1 block text-white underline underline-offset-4">{company.email}</a>
            <span className="mt-2 block">{company.hours}</span>
          </div>
        </div>
      </footer>
      <ConceptBar current="institutional" />
    </div>
  );
}
