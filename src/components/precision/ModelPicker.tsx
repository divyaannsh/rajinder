"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Download } from "lucide-react";
import { REPRESENTATIVE_PHOTO, modelSpecs, models, specSheet } from "@/data/site";

// Rajindra colours: title navy, primary blue, secondary blue (original site scheme).
const INK = "#0a2540";
const LIGHT = "#678fd5";
const mono = "font-mono";
const EASE = [0.22, 1, 0.36, 1] as const;

export default function ModelPicker() {
  const [i, setI] = useState(() => Math.max(0, models.findIndex((x) => x.name === "2.0-T")));
  const m = models[i];
  const max = models[models.length - 1].capacityW;
  const rows: [string, string][] = [
    ["Cooling capacity", `${m.capacityW.toLocaleString("en-IN")} W`], ["Temperature stability", "±1 °C"], ["Control", "Digital"],
    ...modelSpecs(m),
  ];
  return (
    <div className="grid gap-8 lg:grid-cols-[.9fr_1.1fr]">
      <div>
        <div role="tablist" aria-label="Chiller models" className="grid grid-cols-4 gap-2">
          {models.map((x, k) => (
            <button key={x.name} role="tab" aria-selected={k === i} onClick={() => setI(k)}
              className={`rounded-xl border px-2 py-3 text-center text-sm font-semibold transition ${k === i ? "border-[#678fd5] bg-[#678fd5] text-[#0a2540]" : "border-white/15 bg-white/5 text-white hover:border-white/40"}`}>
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
          <div className="mt-5 h-2 overflow-hidden rounded-full bg-white/10"><motion.div className="h-full rounded-full" style={{ background: LIGHT }} animate={{ width: `${(m.capacityW / max) * 100}%` }} transition={{ duration: 0.6, ease: EASE }} /></div>
          <p className="mt-6 max-w-sm text-white/60">Model {m.name}. Larger and custom capacities are built to requirement.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href={`/contact/?type=quote&note=${encodeURIComponent(`Quotation for model ${m.name}`)}`} className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3.5 font-semibold" style={{ color: INK }}>Ask for a price on {m.name} <ArrowRight className="size-4" aria-hidden="true" /></Link>
            <a href={specSheet(m.name)} download className="inline-flex items-center gap-2 rounded-full border border-white/30 px-6 py-3.5 font-semibold"><Download className="size-4" aria-hidden="true" />Spec sheet</a>
          </div>
        </div>
      </div>
      <div>
      <div className="relative mb-4 h-[clamp(220px,26vw,300px)] overflow-hidden rounded-2xl bg-white">
        <AnimatePresence mode="wait">
          <motion.div key={m.name} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
            {/* the same photo, blurred, fills the space beside a tall photo */}
            <Image src={m.photo ?? REPRESENTATIVE_PHOTO} alt="" aria-hidden="true" fill sizes="(min-width: 1024px) 600px, 100vw" className="scale-110 object-cover opacity-50 blur-2xl" />
            <Image src={m.photo ?? REPRESENTATIVE_PHOTO} alt={m.photo ? `Rajindra ${m.name} chiller` : "Rajindra laboratory chiller (representative photo)"} fill sizes="(min-width: 1024px) 600px, 100vw" className="object-contain" />
          </motion.div>
        </AnimatePresence>
        {!m.photo && <span className="absolute bottom-2 left-2 rounded-full bg-[#0a2540]/80 px-2.5 py-1 text-[11px] text-white">Representative photo</span>}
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
    </div>
  );
}
