"use client";

import { useMemo } from "react";
import { motion, useReducedMotion } from "framer-motion";

// Rajindra colours: title navy, primary blue, secondary blue (original site scheme).
const INK = "#0a2540";
const CYAN = "#234982";
const mono = "font-mono";

/* Temperature trace: steady at set point, a heat-load step at t≈35%, PID pulls it back inside ±1 °C. */
export default function StabilityChart() {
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
    <figure className="rounded-2xl border border-[#dfe5ee] bg-white p-5 shadow-[0_30px_60px_-40px_rgba(10,26,63,.5)]">
      <figcaption className={`flex items-center justify-between text-[11px] uppercase tracking-[.14em] text-[#56636f] ${mono}`}>
        <span>Outlet water temperature</span>
        <span className="flex items-center gap-2"><i className="size-2 animate-pulse rounded-full bg-emerald-500" />PID control</span>
      </figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} className="mt-3 w-full" role="img" aria-label="Chart: outlet temperature stays within plus or minus 1 degree Celsius of the set point, and returns to it after a heat load is applied.">
        <rect x="0" y={mid - band} width={W} height={band * 2} fill={CYAN} opacity=".09" />
        {[mid - band, mid + band].map((y) => <line key={y} x1="0" x2={W} y1={y} y2={y} stroke={CYAN} strokeDasharray="5 5" strokeWidth="1" />)}
        <line x1="0" x2={W} y1={mid} y2={mid} stroke="#c9d3e2" strokeWidth="1" />
        <line x1={W * 0.35} x2={W * 0.35} y1="14" y2={H - 8} stroke="#f59e0b" strokeDasharray="3 4" strokeWidth="1" />
        <text x={W * 0.35 + 8} y="24" fontSize="11" fill="#b45309" fontFamily="monospace">heat load applied</text>
        <text x="6" y={mid - band - 6} fontSize="11" fill={CYAN} fontFamily="monospace">+1 °C</text>
        <text x="6" y={mid + band + 15} fontSize="11" fill={CYAN} fontFamily="monospace">−1 °C</text>
        <text x={W - 6} y={mid - 6} fontSize="11" fill="#56636f" fontFamily="monospace" textAnchor="end">set point</text>
        <motion.path d={d} fill="none" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round"
          initial={reduce ? false : { pathLength: 0 }} animate={{ pathLength: 1 }}
          transition={reduce ? undefined : { duration: 5, ease: "linear", repeat: Infinity, repeatDelay: 2.2 }} />
      </svg>
      <p className="mt-2 text-sm text-[#56636f]">Temperature stability <b className="text-[#0a2540]">±1 °C</b> on every model. Illustration of the control behaviour.</p>
    </figure>
  );
}
