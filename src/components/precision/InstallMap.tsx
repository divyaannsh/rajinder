"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { MapPin } from "lucide-react";
import { cityCoords, installs, works } from "@/data/site";

/* Installations plotted by city, with lines from the Greater Noida works.
   Delhi NCR is one point on the main map and gets its own zoomed inset, so its six
   cities do not pile up. Cities sit at their real latitude/longitude; no national
   boundary is drawn. */

const W = 720, H = 560;
const MAIN = { lon: [71.4, 88.6], lat: [20.2, 33.5], pad: 30 };
const INSET = { x: 452, y: 20, w: 248, h: 190, lon: [76.68, 77.66], lat: [28.28, 28.7] };
const COS = Math.cos((26 * Math.PI) / 180);
const NCR = ["New Delhi", "Noida", "Gurugram", "Faridabad", "Manesar", "Dadri"];
const NCR_KEY = "Delhi NCR";
// Label side for cities that sit close to a neighbour.
const LEFT = new Set(["Patiala", "Kanpur", "Jaipur", "Surat", "Sanand", "Jammu"]);
// Label positions inside the NCR inset, so names clear their neighbours and the works marker.
const INSET_POS: Record<string, "left" | "right" | "top"> = { Manesar: "left", Gurugram: "left", "New Delhi": "left", Faridabad: "left", Noida: "top", Dadri: "right" };

const INK = "#0a2540", ACCENT = "#678fd5", BRAND = "#234982";

function mainXY(lat: number, lon: number) {
  const { lon: L, lat: A, pad } = MAIN;
  const spanX = (L[1] - L[0]) * COS, spanY = A[1] - A[0];
  const scale = Math.min((W - pad * 2) / spanX, (H - pad * 2) / spanY);
  const offX = (W - spanX * scale) / 2, offY = (H - spanY * scale) / 2;
  return { x: offX + (lon - L[0]) * COS * scale, y: offY + (A[1] - lat) * scale };
}
function insetXY(lat: number, lon: number) {
  const { x, y, w, h, lon: L, lat: A } = INSET;
  return { x: x + 18 + ((lon - L[0]) / (L[1] - L[0])) * (w - 36), y: y + 30 + ((A[1] - lat) / (A[1] - A[0])) * (h - 48) };
}

type City = { name: string; list: typeof installs; x: number; y: number };

export default function InstallMap() {
  const reduce = useReducedMotion();
  const { cities, ncrCities, ncrList } = useMemo(() => {
    const by = new Map<string, typeof installs>();
    for (const r of installs) if (cityCoords[r.place]) by.set(r.place, [...(by.get(r.place) || []), r]);
    const all = [...by.entries()].map(([name, list]) => ({ name, list }));
    const ncrCities: City[] = all.filter((c) => NCR.includes(c.name)).map((c) => ({ ...c, ...insetXY(...cityCoords[c.name]) }));
    const ncrList = ncrCities.flatMap((c) => c.list.map((r) => ({ ...r, org: `${r.org} · ${c.name}` })));
    const outside: City[] = all.filter((c) => !NCR.includes(c.name)).map((c) => ({ ...c, ...mainXY(...cityCoords[c.name]) }));
    return { cities: outside, ncrCities, ncrList };
  }, []);

  const hub = mainXY(cityCoords["New Delhi"][0], cityCoords["New Delhi"][1]);
  const worksIn = insetXY(works.lat, works.lon);
  const total = cities.length + ncrCities.length;
  const mapped = ncrList.length + cities.reduce((n, c) => n + c.list.length, 0);

  const chips = [{ name: NCR_KEY, count: ncrList.length }, ...[...cities, ...ncrCities].sort((a, b) => b.list.length - a.list.length).map((c) => ({ name: c.name, count: c.list.length }))];
  const [sel, setSel] = useState<string>(NCR_KEY);
  const selIsNcr = sel === NCR_KEY || NCR.includes(sel);
  const activeList = sel === NCR_KEY ? ncrList : [...cities, ...ncrCities].find((c) => c.name === sel)?.list ?? [];

  const pulse = (x: number, y: number, r: number) =>
    !reduce && <motion.circle cx={x} cy={y} r={r} fill="none" stroke={ACCENT} initial={{ opacity: 0.8, scale: 1 }} animate={{ opacity: 0, scale: 2.6 }} transition={{ duration: 1.6, repeat: Infinity }} style={{ transformOrigin: `${x}px ${y}px` }} />;

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[1.35fr_.65fr]">
      <figure className="overflow-hidden rounded-2xl text-white" style={{ background: INK }}>
        <figcaption className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-3.5">
          <span className="text-lg font-bold">{total} cities <span className="font-medium text-white/60">· {mapped} installations mapped</span></span>
          <span className="flex items-center gap-4 text-xs text-white/60">
            <span className="flex items-center gap-1.5"><i className="size-2.5 rotate-45 bg-white" />Works, Greater Noida</span>
            <span className="flex items-center gap-1.5"><i className="size-2.5 rounded-full" style={{ background: ACCENT }} />Installations</span>
          </span>
        </figcaption>
        <svg viewBox={`0 0 ${W} ${H}`} className="block w-full" role="img" aria-label={`Map of ${total} cities with Rajindra installations, with Delhi NCR shown in a zoomed inset.`}>
          <defs>
            <pattern id="dots" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="1.5" cy="1.5" r="1.1" fill="rgba(255,255,255,.07)" /></pattern>
            <radialGradient id="glow"><stop offset="0" stopColor={ACCENT} stopOpacity=".55" /><stop offset="1" stopColor={ACCENT} stopOpacity="0" /></radialGradient>
          </defs>
          <rect width={W} height={H} fill="url(#dots)" />
          {[22, 26, 30].map((lat) => {
            const { y } = mainXY(lat, MAIN.lon[0]);
            return <g key={lat}><line x1="0" x2={W} y1={y} y2={y} stroke="rgba(255,255,255,.05)" /><text x="10" y={y - 5} fill="rgba(255,255,255,.28)" fontSize="10" fontFamily="monospace">{lat}°N</text></g>;
          })}

          {/* links from the works (NCR hub) to each city */}
          {cities.map((c, i) => {
            const on = c.name === sel;
            return (
              <motion.path key={`l-${c.name}`} d={`M${hub.x},${hub.y} Q${(hub.x + c.x) / 2},${Math.min(hub.y, c.y) - 46} ${c.x},${c.y}`}
                fill="none" stroke={ACCENT} strokeOpacity={on ? 1 : 0.16} strokeWidth={on ? 2 : 1}
                initial={reduce ? false : { pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }}
                transition={{ duration: 1, delay: 0.2 + i * 0.05, ease: [0.22, 1, 0.36, 1] }} />
            );
          })}

          {/* cities outside NCR */}
          {cities.map((c, i) => {
            const on = c.name === sel;
            const r = 4.5 + Math.sqrt(c.list.length) * 2.4;
            const left = LEFT.has(c.name);
            return (
              <g key={c.name} className="cursor-pointer" onClick={() => setSel(c.name)}>
                <circle cx={c.x} cy={c.y} r={r + 9} fill="transparent" />
                {on && pulse(c.x, c.y, r)}
                <motion.circle cx={c.x} cy={c.y} r={r} fill={on ? "#fff" : ACCENT} stroke={on ? ACCENT : "none"} strokeWidth="3"
                  initial={reduce ? false : { scale: 0 }} whileInView={{ scale: 1 }} viewport={{ once: true }}
                  transition={{ delay: 0.5 + i * 0.05, type: "spring", stiffness: 260, damping: 18 }} style={{ transformOrigin: `${c.x}px ${c.y}px` }} />
                <text x={left ? c.x - r - 6 : c.x + r + 6} y={c.y + 4} textAnchor={left ? "end" : "start"} fill={on ? "#fff" : "rgba(255,255,255,.75)"} fontSize="13" fontWeight={on ? 700 : 500}>{c.name}</text>
              </g>
            );
          })}

          {/* NCR hub on the main map */}
          <g className="cursor-pointer" onClick={() => setSel(NCR_KEY)}>
            <circle cx={hub.x} cy={hub.y} r="30" fill="url(#glow)" />
            {selIsNcr && pulse(hub.x, hub.y, 11)}
            <circle cx={hub.x} cy={hub.y} r="11" fill={selIsNcr ? "#fff" : ACCENT} stroke={ACCENT} strokeWidth="3" />
            <text x={hub.x - 16} y={hub.y + 4} textAnchor="end" fill="#fff" fontSize="13" fontWeight="700">Delhi NCR</text>
          </g>

          {/* leader from the hub to the inset */}
          <path d={`M${hub.x + 12},${hub.y - 6} L${INSET.x},${INSET.y + INSET.h / 2}`} stroke="rgba(255,255,255,.35)" strokeDasharray="4 5" fill="none" />

          {/* NCR inset */}
          <g>
            <rect x={INSET.x} y={INSET.y} width={INSET.w} height={INSET.h} rx="14" fill="#0e2f52" stroke="rgba(255,255,255,.18)" />
            <text x={INSET.x + 14} y={INSET.y + 20} fill="rgba(255,255,255,.6)" fontSize="10.5" fontWeight="700" letterSpacing="1.4">DELHI NCR · ZOOMED</text>
            {ncrCities.map((c) => (
              <line key={`il-${c.name}`} x1={worksIn.x} y1={worksIn.y} x2={c.x} y2={c.y} stroke={ACCENT} strokeOpacity={c.name === sel ? 0.9 : 0.22} strokeWidth={c.name === sel ? 1.6 : 1} />
            ))}
            {ncrCities.map((c) => {
              const on = c.name === sel;
              const r = 4 + Math.sqrt(c.list.length) * 1.8;
              const pos = INSET_POS[c.name] ?? "right";
              const lx = pos === "left" ? c.x - r - 5 : pos === "right" ? c.x + r + 5 : c.x;
              const ly = pos === "top" ? c.y - r - 6 : c.y + 4;
              const anchor = pos === "left" ? "end" : pos === "right" ? "start" : "middle";
              return (
                <g key={`i-${c.name}`} className="cursor-pointer" onClick={() => setSel(c.name)}>
                  <circle cx={c.x} cy={c.y} r={r + 8} fill="transparent" />
                  {on && pulse(c.x, c.y, r)}
                  <circle cx={c.x} cy={c.y} r={r} fill={on ? "#fff" : ACCENT} stroke={on ? ACCENT : "none"} strokeWidth="2.5" />
                  <text x={lx} y={ly} textAnchor={anchor} fill={on ? "#fff" : "rgba(255,255,255,.78)"} fontSize="11.5" fontWeight={on ? 700 : 500}>{c.name}</text>
                </g>
              );
            })}
            <rect x={worksIn.x - 5.5} y={worksIn.y - 5.5} width="11" height="11" fill="#fff" transform={`rotate(45 ${worksIn.x} ${worksIn.y})`} />
            <text x={worksIn.x + 10} y={worksIn.y + 18} fill="#fff" fontSize="11" fontWeight="700">Works</text>
          </g>
        </svg>
      </figure>

      <div className="flex flex-col">
        <div role="group" aria-label="Cities" className="flex flex-wrap gap-2">
          {chips.map((c) => (
            <button key={c.name} type="button" aria-pressed={c.name === sel} onClick={() => setSel(c.name)}
              className={`rounded-full border px-3 py-1.5 text-sm transition ${c.name === sel ? "border-[#0a2540] bg-[#0a2540] text-white" : "border-[#dfe5ee] bg-white hover:border-[#0a2540]"} ${c.name === NCR_KEY ? "font-semibold" : ""}`}>
              {c.name} <span className="opacity-60">{c.count}</span>
            </button>
          ))}
        </div>
        <div className="mt-5 max-h-[400px] overflow-y-auto overscroll-contain rounded-2xl border border-[#dfe5ee] bg-white p-5" aria-live="polite" tabIndex={0}>
          <p className="flex items-center justify-between gap-2 text-lg font-bold">
            <span className="flex items-center gap-2"><MapPin className="size-5" style={{ color: BRAND }} aria-hidden="true" />{sel}</span>
            <span className="text-sm font-medium text-[#56636f]">{activeList.length} installation{activeList.length === 1 ? "" : "s"}</span>
          </p>
          <AnimatePresence mode="wait">
            <motion.ul key={sel} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} className="mt-3 divide-y divide-[#edf1f7]">
              {activeList.map((r, i) => (
                <li key={i} className="py-2.5"><b className="block">{r.org}</b><span className="font-mono text-[13px]" style={{ color: BRAND }}>{r.use}</span></li>
              ))}
            </motion.ul>
          </AnimatePresence>
        </div>
        <p className="mt-3 text-xs text-[#56636f]">Cities are placed by latitude and longitude; Delhi NCR is enlarged in the inset. A few installations without a city in our records are not mapped.</p>
      </div>
    </div>
  );
}
