"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { MapPin } from "lucide-react";
import { cityCoords, installs, works } from "@/data/site";

/* Installations plotted by city with lines from the Greater Noida works.
   Cities sit at their real latitude/longitude; no national boundary is drawn. */

const W = 620, H = 560, PAD = 34;
const LON = [71.5, 88.5], LAT = [19.8, 33.6];
const COS = Math.cos((26 * Math.PI) / 180); // equirectangular, scaled at the middle latitude

function project(lat: number, lon: number) {
  const xr = ((lon - LON[0]) * COS) / ((LON[1] - LON[0]) * COS);
  const yr = (LAT[1] - lat) / (LAT[1] - LAT[0]);
  return { x: PAD + xr * (W - PAD * 2), y: PAD + yr * (H - PAD * 2) };
}

const INK = "#0a1a3f", CYAN = "#00a6d6";

export default function InstallMap() {
  const reduce = useReducedMotion();
  const cities = useMemo(() => {
    const by = new Map<string, typeof installs>();
    for (const r of installs) if (cityCoords[r.place]) by.set(r.place, [...(by.get(r.place) || []), r]);
    return [...by.entries()]
      .map(([name, list]) => ({ name, list, ...project(...cityCoords[name]) }))
      .sort((a, b) => b.list.length - a.list.length);
  }, []);
  const pinned = cities.reduce((n, c) => n + c.list.length, 0);
  const [sel, setSel] = useState(cities[0].name);
  const active = cities.find((c) => c.name === sel)!;
  const home = project(works.lat, works.lon);
  const ncr = new Set(["New Delhi", "Noida", "Gurugram", "Faridabad", "Manesar", "Dadri"]);

  return (
    <div className="grid gap-6 lg:grid-cols-[1.25fr_.75fr]">
      <div className="relative overflow-hidden rounded-2xl text-white" style={{ background: INK }}>
        <svg viewBox={`0 0 ${W} ${H}`} className="block w-full" role="img" aria-label={`Map of ${cities.length} cities with Rajindra installations, connected to the Greater Noida works.`}>
          <defs>
            <pattern id="dots" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="1.5" cy="1.5" r="1.1" fill="rgba(255,255,255,.08)" /></pattern>
            <radialGradient id="glow"><stop offset="0" stopColor={CYAN} stopOpacity=".55" /><stop offset="1" stopColor={CYAN} stopOpacity="0" /></radialGradient>
          </defs>
          <rect width={W} height={H} fill="url(#dots)" />
          {/* latitude guides */}
          {[22, 26, 30].map((lat) => {
            const { y } = project(lat, LON[0]);
            return <g key={lat}><line x1="0" x2={W} y1={y} y2={y} stroke="rgba(255,255,255,.06)" /><text x={W - 8} y={y - 5} fill="rgba(255,255,255,.3)" fontSize="10" textAnchor="end" fontFamily="monospace">{lat}°N</text></g>;
          })}
          {/* links from the works */}
          {cities.map((c, i) => (
            <motion.path key={`l-${c.name}`}
              d={`M${home.x},${home.y} Q${(home.x + c.x) / 2},${Math.min(home.y, c.y) - 40} ${c.x},${c.y}`}
              fill="none" stroke={c.name === sel ? CYAN : "rgba(95,212,244,.28)"} strokeWidth={c.name === sel ? 1.8 : 1}
              initial={reduce ? false : { pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }}
              transition={{ duration: 1.1, delay: 0.2 + i * 0.06, ease: [0.22, 1, 0.36, 1] }} />
          ))}
          {/* works */}
          <circle cx={home.x} cy={home.y} r="26" fill="url(#glow)" />
          <rect x={home.x - 6} y={home.y - 6} width="12" height="12" fill="#fff" transform={`rotate(45 ${home.x} ${home.y})`} />
          {/* cities */}
          {cities.map((c, i) => {
            const r = 4 + Math.sqrt(c.list.length) * 2.6;
            const on = c.name === sel;
            const showLabel = on || !ncr.has(c.name);
            return (
              <g key={c.name} className="cursor-pointer" onClick={() => setSel(c.name)}>
                <motion.circle cx={c.x} cy={c.y} r={r} fill={on ? CYAN : "rgba(95,212,244,.55)"} stroke="#fff" strokeWidth={on ? 2 : 0}
                  initial={reduce ? false : { scale: 0 }} whileInView={{ scale: 1 }} viewport={{ once: true }}
                  transition={{ delay: 0.6 + i * 0.06, type: "spring", stiffness: 260, damping: 18 }} style={{ transformOrigin: `${c.x}px ${c.y}px` }} />
                {on && !reduce && <motion.circle cx={c.x} cy={c.y} r={r} fill="none" stroke={CYAN} initial={{ opacity: 0.8, scale: 1 }} animate={{ opacity: 0, scale: 2.6 }} transition={{ duration: 1.6, repeat: Infinity }} style={{ transformOrigin: `${c.x}px ${c.y}px` }} />}
                {showLabel && <text x={c.x + r + 5} y={c.y + 4} fill={on ? "#fff" : "rgba(255,255,255,.7)"} fontSize="12" fontWeight={on ? 700 : 500}>{c.name}</text>}
              </g>
            );
          })}
          <text x={home.x - 12} y={home.y + 26} fill="#fff" fontSize="11" fontWeight="700" textAnchor="end">Works</text>
        </svg>
        <div className="absolute right-4 top-4 rounded-xl bg-white/10 px-4 py-3 text-right backdrop-blur">
          <p className="text-2xl font-bold tabular-nums">{cities.length} cities</p>
          <p className="text-sm text-white/70">{pinned} installations mapped</p>
        </div>
      </div>

      <div className="flex flex-col">
        <div role="group" aria-label="Cities" className="flex flex-wrap gap-2">
          {cities.map((c) => (
            <button key={c.name} type="button" aria-pressed={c.name === sel} onClick={() => setSel(c.name)}
              className={`rounded-full border px-3 py-1.5 text-sm transition ${c.name === sel ? "border-[#0a1a3f] bg-[#0a1a3f] text-white" : "border-[#d9e1ee] bg-white hover:border-[#0a1a3f]"}`}>
              {c.name} <span className="opacity-60">{c.list.length}</span>
            </button>
          ))}
        </div>
        <div className="mt-5 flex-1 rounded-2xl border border-[#d9e1ee] bg-white p-5" aria-live="polite">
          <p className="flex items-center gap-2 text-lg font-bold"><MapPin className="size-5" style={{ color: CYAN }} aria-hidden="true" />{active.name}</p>
          <AnimatePresence mode="wait">
            <motion.ul key={active.name} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} className="mt-3 divide-y divide-[#eef2f8]">
              {active.list.map((r, i) => (
                <li key={i} className="py-2.5"><b className="block">{r.org}</b><span className="font-mono text-[13px] text-[#0b6f92]">{r.use}</span></li>
              ))}
            </motion.ul>
          </AnimatePresence>
        </div>
        <p className="mt-3 text-xs text-[#5b6780]">Cities are placed by latitude and longitude. A few installations without a city in our records are listed above but not mapped.</p>
      </div>
    </div>
  );
}
