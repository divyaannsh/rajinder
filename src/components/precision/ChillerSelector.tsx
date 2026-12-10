"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Download, MessageCircle } from "lucide-react";
import { installs, models, specSheet } from "@/data/site";

/* Pick an instrument and its heat load; the tool recommends the smallest model that covers the
   load with a 20 % margin and shows where Rajindra chillers already cool that instrument. */

const MARGIN = 1.2;
const INK = "#0a2540", CYAN = "#678fd5"; // secondary blue reads on the dark result panel
const WA = "919266663822";

const INSTRUMENTS = [
  { key: "xrd", label: "XRD", match: /XRD/ },
  { key: "xrf", label: "XRF", match: /XRF/ },
  { key: "xray", label: "X-ray generator", match: /X-ray|XRD|XRF/ },
  { key: "ppms", label: "PPMS / SQUID", match: /PPMS|SQUID/ },
  { key: "laser", label: "Laser", match: /Laser/ },
  { key: "thin", label: "Sputtering / PLD / ALD", match: /Sputtering|PLD|ALD/ },
  { key: "ms", label: "Mass spectrometer", match: /Mass spectrometer/ },
  { key: "magnet", label: "Magnet", match: /Magnet/ },
  { key: "process", label: "Process / industrial", match: /Process|PVC|roller|weatherometer|Furnace/i },
] as const;

const QUICK = [2, 3, 4, 9, 18]; // X-ray generator ratings that appear in our installation list

export default function ChillerSelector() {
  const [inst, setInst] = useState<(typeof INSTRUMENTS)[number]["key"]>("xrd");
  const [load, setLoad] = useState("3");
  const kw = Math.max(0, parseFloat(load) || 0);
  const need = kw * MARGIN;
  const pick = models.find((m) => m.capacityW / 1000 >= need);
  const instrument = INSTRUMENTS.find((i) => i.key === inst)!;
  const refs = useMemo(() => installs.filter((r) => instrument.match.test(r.use)), [instrument]);
  const orgs = [...new Set(refs.map((r) => r.org.split(",")[0]))];

  const summary = `Instrument: ${instrument.label}. Heat load: ${kw} kW.${pick ? ` Suggested model: ${pick.name}.` : " Needs a custom chiller."}`;
  const wa = `https://wa.me/${WA}?text=${encodeURIComponent(`Hi, I need a chiller quotation. ${summary}`)}`;
  const quote = `/contact/?type=quote&note=${encodeURIComponent(summary)}`;

  const label = `text-[12px] uppercase tracking-[.16em] text-[#56636f] font-mono`;

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
      {/* inputs */}
      <div className="rounded-2xl border border-[#dfe5ee] bg-white p-6 md:p-8">
        <p className={label}>1 · Instrument</p>
        <div className="mt-3 flex flex-wrap gap-2" role="radiogroup" aria-label="Instrument">
          {INSTRUMENTS.map((i) => (
            <button key={i.key} type="button" role="radio" aria-checked={inst === i.key} onClick={() => setInst(i.key)}
              className={`rounded-full border px-4 py-2 text-sm font-medium transition ${inst === i.key ? "border-[#0a2540] bg-[#0a2540] text-white" : "border-[#dfe5ee] hover:border-[#0a2540]"}`}>
              {i.label}
            </button>
          ))}
        </div>

        <label htmlFor="load" className={`${label} mt-8 block`}>2 · Heat load to remove (kW)</label>
        <div className="mt-3 flex items-center gap-3">
          <input id="load" type="number" inputMode="decimal" min={0} step={0.5} value={load} onChange={(e) => setLoad(e.target.value)}
            className="w-32 rounded-xl border border-[#c9d3e2] px-4 py-3 text-2xl font-bold tabular-nums outline-none focus:border-[#234982] focus:ring-4 focus:ring-[#234982]/20" />
          <span className="text-lg text-[#56636f]">kW</span>
        </div>
        <input type="range" min={0.5} max={30} step={0.5} value={Math.min(30, kw || 0.5)} onChange={(e) => setLoad(e.target.value)} aria-label="Heat load slider"
          className="mt-5 w-full accent-[#234982]" />
        <p className="mt-4 text-sm text-[#56636f]">X-ray generator? Use its rated power:</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {QUICK.map((q) => (
            <button key={q} type="button" onClick={() => setLoad(String(q))} className={`rounded-lg border px-3 py-1.5 text-sm ${kw === q ? "border-[#234982] bg-[#234982]/10 font-semibold" : "border-[#dfe5ee]"}`}>{q} kW</button>
          ))}
        </div>
        <p className="mt-6 text-sm leading-relaxed text-[#56636f]">The heat load is in the instrument&apos;s manual, usually under &ldquo;cooling water&rdquo; or &ldquo;heat dissipation&rdquo;. We add a 20&nbsp;% margin. Our engineers confirm the final size.</p>
      </div>

      {/* result */}
      <div className="flex flex-col rounded-2xl p-6 text-white md:p-8" style={{ background: INK }} aria-live="polite">
        <p className={label.replace("text-[#56636f]", "text-white/50")}>Suggested model</p>
        <AnimatePresence mode="wait">
          <motion.div key={pick?.name ?? "custom"} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.25 }}>
            {pick ? (
              <>
                <p className="mt-2 text-[clamp(3rem,7vw,4.6rem)] font-bold leading-none tracking-[-.03em]">{pick.name}</p>
                <p className="mt-3 text-white/70">{[`${(pick.capacityW / 1000).toFixed(1)} kW cooling`, pick.tank && `${pick.tank} tank`, pick.flow && `${pick.flow} L/min`, pick.supply ?? "other specifications on request"].filter(Boolean).join(" · ")}</p>
              </>
            ) : (
              <>
                <p className="mt-2 text-[clamp(2.4rem,6vw,3.6rem)] font-bold leading-none tracking-[-.03em]">Custom build</p>
                <p className="mt-3 text-white/70">{kw > 0 ? `${need.toFixed(1)} kW is above our largest standard model (35.2 kW). We build larger chillers and central plants to order.` : "Enter the heat load to see a model."}</p>
              </>
            )}
          </motion.div>
        </AnimatePresence>

        {kw > 0 && (
          <div className="mt-6">
            <div className="flex justify-between text-xs text-white/50"><span>Needed {need.toFixed(1)} kW</span>{pick && <span>Model {(pick.capacityW / 1000).toFixed(1)} kW</span>}</div>
            <div className="relative mt-2 h-2.5 overflow-hidden rounded-full bg-white/10">
              <motion.div className="absolute inset-y-0 left-0 rounded-full" style={{ background: CYAN }} animate={{ width: `${Math.min(100, (need / (pick ? pick.capacityW / 1000 : need)) * 100)}%` }} transition={{ duration: 0.5 }} />
            </div>
          </div>
        )}

        <div className="mt-8 border-t border-white/15 pt-6">
          <p className="text-sm text-white/60">{refs.length ? `Rajindra chillers already cool ${instrument.label} at` : `No ${instrument.label} installation in our reference list yet.`}</p>
          {refs.length > 0 && (
            <ul className="mt-3 flex flex-wrap gap-2">
              {orgs.slice(0, 6).map((o) => <li key={o} className="rounded-full bg-white/10 px-3 py-1.5 text-sm">{o}</li>)}
              {orgs.length > 6 && <li className="rounded-full px-3 py-1.5 text-sm text-white/60">+{orgs.length - 6} more</li>}
            </ul>
          )}
        </div>

        <div className="mt-auto flex flex-wrap gap-3 pt-8">
          <Link href={quote} className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold" style={{ color: INK }}>Request quotation <ArrowRight className="size-4" aria-hidden="true" /></Link>
          <a href={wa} target="_blank" rel="noopener" className="inline-flex items-center gap-2 rounded-full bg-[#1fa855] px-5 py-3 text-sm font-semibold"><MessageCircle className="size-4" aria-hidden="true" />WhatsApp</a>
          {pick && <a href={specSheet(pick.name)} download className="inline-flex items-center gap-2 rounded-full border border-white/30 px-5 py-3 text-sm font-semibold"><Download className="size-4" aria-hidden="true" />{pick.name} spec sheet</a>}
        </div>
      </div>
    </div>
  );
}
