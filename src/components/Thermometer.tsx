"use client";

import { useState } from "react";
import { motion, useMotionValueEvent, useScroll, useTransform } from "framer-motion";

/* Fixed thermometer on the right edge: reads 38 °C at the top of the page and falls to the
   7 °C set point as the page scrolls. Light indigo cools into Rajindra's blues. Decorative. */
export default function Thermometer({ from = 38, to = 7 }: { from?: number; to?: number }) {
  const { scrollYProgress } = useScroll();
  const [t, setT] = useState(from);
  useMotionValueEvent(scrollYProgress, "change", (v) => setT(from - (from - to) * Math.min(1, Math.max(0, v))));
  const h = useTransform(scrollYProgress, [0, 1], ["100%", "8%"]);
  const color = useTransform(scrollYProgress, [0, 0.35, 1], ["#b9a8f0", "#8e7ae0", "#678fd5"]);
  return (
    <div aria-hidden="true" className="fixed right-4 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-center gap-3 rounded-full border border-white/10 bg-[#0a2540]/70 px-2 py-4 backdrop-blur-md xl:flex">
      <motion.span style={{ color }} className="font-display text-lg font-extrabold tabular-nums">{t.toFixed(1)}°</motion.span>
      <div className="relative h-[34vh] w-2.5 overflow-hidden rounded-full bg-white/15">
        <motion.div style={{ height: h, background: color }} className="absolute inset-x-0 bottom-0 rounded-full" />
      </div>
      <motion.span style={{ background: color }} className="size-6 rounded-full" />
      <span className="text-[9px] font-semibold uppercase tracking-[.18em] text-white/55">Set {to}.0</span>
    </div>
  );
}
