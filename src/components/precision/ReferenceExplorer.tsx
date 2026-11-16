"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { installs, sectors, type Sector } from "@/data/site";

// Rajindra colours: title navy, primary blue, secondary blue (original site scheme).
const INK = "#0a2540";
const mono = "font-mono";

export default function ReferenceExplorer() {
  const [sector, setSector] = useState<Sector | "all">("all");
  const [showAll, setShowAll] = useState(false);
  const list = sector === "all" ? installs : installs.filter((i) => i.sector === sector);
  const shown = showAll ? list : list.slice(0, 10);
  const count = (k: Sector) => installs.filter((i) => i.sector === k).length;
  const chip = (active: boolean) => `rounded-full border px-4 py-2 text-sm font-medium transition ${active ? "border-[#0a2540] bg-[#0a2540] text-white" : "border-[#dfe5ee] bg-white hover:border-[#0a2540]"}`;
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
      <div className="mt-6 overflow-hidden rounded-2xl border border-[#dfe5ee] bg-white">
        <div className={`hidden grid-cols-[1.4fr_.7fr_1fr] gap-4 border-b border-[#dfe5ee] bg-[#f4f7fb] px-5 py-3 text-[11px] uppercase tracking-[.14em] text-[#56636f] sm:grid ${mono}`}>
          <span>Organisation</span><span>Place</span><span>Chiller cools</span>
        </div>
        <ul aria-live="polite">
          <AnimatePresence initial={false} mode="popLayout">
            {shown.map((r, i) => (
              <motion.li key={`${sector}-${r.org}-${r.use}-${i}`} layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25, delay: Math.min(i, 10) * 0.02 }}
                className="grid gap-x-4 gap-y-0.5 border-b border-[#edf1f7] px-5 py-3.5 last:border-0 sm:grid-cols-[1.4fr_.7fr_1fr]">
                <span className="font-semibold">{r.org}</span>
                <span className="text-[#56636f]">{r.place}</span>
                <span className={`text-[13px] ${mono}`} style={{ color: "#234982" }}>{r.use}</span>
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
