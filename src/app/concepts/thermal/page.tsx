"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, Phone } from "lucide-react";
import ConceptBar from "../ConceptBar";
import ClientLogos from "@/components/precision/ClientLogos";
import { afterSales, company, govClients, industries, products, reasons } from "@/data/site";

/* Concept 3 — Thermal. The whole page is a cooling curve: it starts warm (38 °C ambient)
   and cools to the 7 °C set point as you scroll. A thermometer on the side tracks it. */

const WARM = "#2b0d06";
const MID = "#1a0f2e";
const COLD = "#04122c";

function Thermometer({ progress }: { progress: ReturnType<typeof useScroll>["scrollYProgress"] }) {
  const [t, setT] = useState(38);
  useMotionValueEvent(progress, "change", (v) => setT(38 - 31 * Math.min(1, Math.max(0, v))));
  const h = useTransform(progress, [0, 1], ["100%", "8%"]);
  const color = useTransform(progress, [0, 0.5, 1], ["#ff7a3d", "#a78bfa", "#38bdf8"]);
  return (
    <div aria-hidden="true" className="fixed right-5 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-center gap-3 lg:flex">
      <motion.span style={{ color }} className="font-[family-name:var(--font-bricolage)] text-2xl font-extrabold tabular-nums">{t.toFixed(1)}°</motion.span>
      <div className="relative h-[46vh] w-3 overflow-hidden rounded-full bg-white/10">
        <motion.div style={{ height: h, background: color }} className="absolute inset-x-0 bottom-0 rounded-full" />
      </div>
      <motion.span style={{ background: color }} className="size-7 rounded-full shadow-[0_0_24px_currentColor]" />
      <span className="text-[10px] uppercase tracking-[.2em] text-white/50">Set 7.0</span>
    </div>
  );
}

function Rise({ children, delay = 0, className = "" }: { children: React.ReactNode; delay?: number; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.div className={className} initial={reduce ? false : { opacity: 0, y: 40, filter: "blur(8px)" }} whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "-80px" }} transition={{ duration: 0.9, delay, ease: [0.22, 1, 0.36, 1] }}>
      {children}
    </motion.div>
  );
}

export default function Thermal() {
  const { scrollYProgress } = useScroll();
  const bg = useTransform(scrollYProgress, [0, 0.45, 1], [WARM, MID, COLD]);
  const glow = useTransform(scrollYProgress, [0, 0.5, 1], ["rgba(255,106,26,.45)", "rgba(167,139,250,.32)", "rgba(56,189,248,.35)"]);
  const display = "font-[family-name:var(--font-bricolage)]";

  return (
    <motion.div style={{ backgroundColor: bg }} className="relative isolate min-h-screen text-white">
      <motion.div aria-hidden="true" style={{ background: glow }} className="pointer-events-none fixed -right-40 -top-40 -z-10 size-[720px] rounded-full blur-[160px]" />
      <Thermometer progress={scrollYProgress} />

      <header className="sticky top-0 z-50 bg-black/10 backdrop-blur-xl">
        <div className="mx-auto flex h-[72px] max-w-[1280px] items-center justify-between px-[clamp(16px,4vw,40px)]">
          <Image src="/images/logo-white.png" alt="Rajindra Air Conditioner" width={170} height={42} className="h-auto w-[150px] sm:w-[170px]" priority />
          <nav aria-label="Main" className="hidden gap-8 text-sm text-white/75 md:flex">
            {["Products", "Institutions", "Industries", "Service"].map((n) => <a key={n} href={`#${n.toLowerCase()}`} className="hover:text-white">{n}</a>)}
          </nav>
          <Link href="/contact/?type=quote" className="rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-[#2b0d06]">Get a quote</Link>
        </div>
      </header>

      {/* Hero: it is hot outside */}
      <section className="relative mx-auto grid min-h-[calc(100vh-72px)] max-w-[1280px] items-center gap-10 px-[clamp(16px,4vw,40px)] py-16 lg:grid-cols-[1.2fr_.8fr]">
        <div>
          <Rise><p className="text-sm uppercase tracking-[.24em] text-[#ffb58a]">Ambient 38 °C · Greater Noida</p></Rise>
          <Rise delay={0.1}>
            <h1 className={`${display} mt-6 text-[clamp(3.2rem,8vw,7.2rem)] font-extrabold leading-[.92] tracking-[-.04em]`}>
              Outside it&apos;s <span className="bg-gradient-to-r from-[#ff7a3d] to-[#ffb58a] bg-clip-text text-transparent">38°.</span><br />
              Your process<br />needs <span className="bg-gradient-to-r from-[#7dd3fc] to-[#38bdf8] bg-clip-text text-transparent">7°.</span>
            </h1>
          </Rise>
          <Rise delay={0.25}>
            <p className="mt-8 max-w-xl text-lg leading-relaxed text-white/70">Rajindra builds the industrial water chillers that close that gap — designed, manufactured and tested in our own factory, every season.</p>
            <div className="mt-10 flex flex-wrap gap-3">
              <Link href="/contact/?type=quote" className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-4 font-semibold text-[#2b0d06]">Get a quotation <ArrowRight className="size-4" aria-hidden="true" /></Link>
              <a href="#products" className="rounded-full border border-white/25 px-7 py-4 font-semibold">See the chillers</a>
            </div>
            <p className="mt-12 text-sm text-white/50">Scroll — the page cools to the set point.</p>
          </Rise>
        </div>
        <Rise delay={0.3} className="relative">
          <div className="absolute inset-0 -z-10 rounded-full bg-[radial-gradient(circle,rgba(255,122,61,.4),transparent_65%)] blur-2xl" />
          <motion.div animate={{ y: [0, -14, 0] }} transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }} className="rounded-[40px] bg-white p-6 shadow-[0_60px_120px_-40px_rgba(0,0,0,.7)]">
            <Image src="/images/chiller-hero.webp" alt="Rajindra industrial water chiller" width={700} height={700} priority className="aspect-square w-full object-contain" />
          </motion.div>
        </Rise>
      </section>

      {/* Institutions */}
      <section id="institutions" className="mx-auto max-w-[1280px] px-[clamp(16px,4vw,40px)] py-[clamp(64px,9vw,128px)]">
        <Rise><h2 className={`${display} max-w-3xl text-[clamp(2.2rem,5vw,4.2rem)] font-extrabold leading-[.98] tracking-[-.03em]`}>Trusted where temperature is not negotiable.</h2></Rise>
        <div className="mt-14 grid gap-px overflow-hidden rounded-[28px] bg-white/10 sm:grid-cols-2 lg:grid-cols-3">
          {govClients.map((c, i) => (
            <Rise key={c.abbr} delay={i * 0.06} className="bg-black/20 p-8 backdrop-blur">
              <p className={`${display} text-4xl font-extrabold`}>{c.abbr}</p>
              <p className="mt-3 font-semibold">{c.name}</p>
              <p className="text-sm text-white/55">{c.parent}</p>
            </Rise>
          ))}
        </div>
      </section>

      {/* Clients */}
      <section id="clients" className="mx-auto max-w-[1280px] px-[clamp(16px,4vw,40px)] py-[clamp(64px,9vw,128px)]">
        <Rise><p className="text-sm uppercase tracking-[.24em] text-white/50">Our valuable clients</p></Rise>
        <Rise delay={0.1}><h2 className={`${display} mt-4 mb-12 max-w-3xl text-[clamp(2.2rem,5vw,4.2rem)] font-extrabold leading-[.98] tracking-[-.03em]`}>1500 clients keep their temperature with us.</h2></Rise>
        <ClientLogos dark />
      </section>

      {/* Products: horizontal cards, frosted */}
      <section id="products" className="mx-auto max-w-[1280px] px-[clamp(16px,4vw,40px)] py-[clamp(64px,9vw,128px)]">
        <Rise><p className="text-sm uppercase tracking-[.24em] text-white/50">Cooling down · 24 °C</p></Rise>
        <Rise delay={0.1}><h2 className={`${display} mt-4 text-[clamp(2.2rem,5vw,4.2rem)] font-extrabold leading-[.98] tracking-[-.03em]`}>Three ways to hold the line.</h2></Rise>
        <div className="mt-14 grid gap-6 lg:grid-cols-3">
          {products.map((p, i) => (
            <Rise key={p.slug} delay={i * 0.1}>
              <Link href={`/products/${p.slug}/`} className="group block overflow-hidden rounded-[28px] border border-white/10 bg-white/[.06] backdrop-blur-xl transition hover:border-white/30">
                <div className="grid h-[280px] place-items-center bg-white p-6"><Image src={p.image} alt={p.name} width={600} height={500} className="max-h-full w-auto object-contain transition duration-700 group-hover:scale-105" /></div>
                <div className="p-7">
                  <p className="text-xs uppercase tracking-[.2em] text-white/50">{p.type}</p>
                  <h3 className={`${display} mt-2 text-2xl font-bold`}>{p.name}</h3>
                  <p className="mt-3 text-white/65">{p.short}</p>
                  <span className="mt-6 inline-flex items-center gap-2 font-semibold">Details <ArrowRight className="size-4 transition group-hover:translate-x-1" aria-hidden="true" /></span>
                </div>
              </Link>
            </Rise>
          ))}
        </div>
      </section>

      {/* Big numbers */}
      <section className="mx-auto grid max-w-[1280px] gap-10 px-[clamp(16px,4vw,40px)] py-[clamp(64px,9vw,128px)] md:grid-cols-3">
        {[["850+", "Projects completed"], ["99%", "Customer satisfaction"], ["In-house", "Designed, built and tested in Greater Noida"]].map(([n, l], i) => (
          <Rise key={l} delay={i * 0.1} className="border-t border-white/20 pt-6">
            <p className={`${display} text-[clamp(3.4rem,7vw,6rem)] font-extrabold leading-none tracking-[-.04em]`}>{n}</p>
            <p className="mt-3 text-white/60">{l}</p>
          </Rise>
        ))}
      </section>

      {/* Why + industries */}
      <section id="industries" className="mx-auto grid max-w-[1280px] gap-16 px-[clamp(16px,4vw,40px)] py-[clamp(64px,9vw,128px)] lg:grid-cols-2">
        <div>
          <Rise><p className="text-sm uppercase tracking-[.24em] text-white/50">Nearly there · 12 °C</p></Rise>
          <Rise delay={0.1}><h2 className={`${display} mt-4 text-[clamp(2rem,4vw,3.4rem)] font-extrabold leading-[1] tracking-[-.03em]`}>Why plants choose Rajindra</h2></Rise>
          <ul className="mt-10 grid gap-6">
            {reasons.slice(0, 4).map((r, i) => (
              <Rise key={r.title} delay={i * 0.06}><li className="border-l-2 border-[#7dd3fc] pl-5"><b className="block text-lg">{r.title}</b><span className="text-white/60">{r.text}</span></li></Rise>
            ))}
          </ul>
        </div>
        <div>
          <Rise><h3 className={`${display} text-xl font-bold text-white/80`}>Industries</h3></Rise>
          <div className="mt-6 flex flex-wrap gap-3">
            {industries.map((x, i) => <Rise key={x.title} delay={i * 0.04}><span className="inline-block rounded-full border border-white/20 bg-white/5 px-5 py-3 text-lg">{x.title}</span></Rise>)}
          </div>
          <Rise delay={0.2}><h3 id="service" className={`${display} mt-12 text-xl font-bold text-white/80`}>After-sales</h3></Rise>
          <div className="mt-6 flex flex-wrap gap-3">
            {afterSales.map((x, i) => <Rise key={x.title} delay={i * 0.04}><span className="inline-block rounded-full bg-white/10 px-5 py-3">{x.title}</span></Rise>)}
          </div>
        </div>
      </section>

      {/* Set point reached */}
      <section className="mx-auto max-w-[1280px] px-[clamp(16px,4vw,40px)] pb-40 pt-[clamp(64px,9vw,128px)]">
        <Rise className="overflow-hidden rounded-[40px] border border-[#38bdf8]/30 bg-[#38bdf8]/10 p-[clamp(28px,6vw,80px)] backdrop-blur">
          <p className="text-sm uppercase tracking-[.24em] text-[#7dd3fc]">Set point reached · 7.0 °C</p>
          <h2 className={`${display} mt-4 text-[clamp(2.4rem,6vw,5rem)] font-extrabold leading-[.95] tracking-[-.04em]`}>Tell us your load.<br />We&apos;ll hold the temperature.</h2>
          <div className="mt-10 flex flex-wrap items-center gap-6">
            <a href={`tel:${company.phoneTel}`} className="inline-flex items-center gap-3 rounded-full bg-white px-7 py-4 text-lg font-bold text-[#04122c]"><Phone className="size-5" aria-hidden="true" />{company.phoneDisplay}</a>
            <a href={`mailto:${company.email}`} className="text-lg text-white/80 underline-offset-4 hover:underline">{company.email}</a>
          </div>
          <p className="mt-10 text-sm text-white/50">Factory: {company.factory}</p>
        </Rise>
      </section>
      <ConceptBar current="thermal" />
    </motion.div>
  );
}
