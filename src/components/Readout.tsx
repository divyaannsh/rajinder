"use client";

import { useEffect, useState } from "react";
import { animate, useReducedMotion } from "framer-motion";

// A chiller controller display: seven-segment digits that cool from ambient to the set point.
const SEG: Record<string, string> = {
  "0": "abcdef", "1": "bc", "2": "abged", "3": "abgcd", "4": "fgbc",
  "5": "afgcd", "6": "afgedc", "7": "abc", "8": "abcdefg", "9": "abcdfg",
};
const h = (x1: number, x2: number, y: number) => `${x1},${y} ${x1 + 4},${y - 4} ${x2 - 4},${y - 4} ${x2},${y} ${x2 - 4},${y + 4} ${x1 + 4},${y + 4}`;
const v = (x: number, y1: number, y2: number) => `${x},${y1} ${x + 4},${y1 + 4} ${x + 4},${y2 - 4} ${x},${y2} ${x - 4},${y2 - 4} ${x - 4},${y1 + 4}`;
const SHAPES: Record<string, string> = {
  a: h(13, 47, 6), b: v(49, 8, 48), c: v(49, 52, 92), d: h(13, 47, 94), e: v(11, 52, 92), f: v(11, 8, 48), g: h(13, 47, 50),
};

function Digit({ ch, dot = false }: { ch: string; dot?: boolean }) {
  const on = SEG[ch] || "";
  return (
    <svg viewBox={dot ? "0 0 72 100" : "0 0 60 100"} className="h-full w-auto overflow-visible" aria-hidden="true">
      <g transform="skewX(-7) translate(8 0)">
        {Object.entries(SHAPES).map(([k, pts]) => (
          <polygon key={k} points={pts} className={`fill-sky transition-opacity duration-100 ${on.includes(k) ? "opacity-100 [filter:drop-shadow(0_0_4px_rgba(56,189,248,.8))]" : "opacity-[.07]"}`} />
        ))}
        {dot && <circle cx="60" cy="92" r="5" className="fill-sky [filter:drop-shadow(0_0_4px_rgba(56,189,248,.8))]" />}
      </g>
    </svg>
  );
}

export default function Readout({ from = 32, to = 7 }: { from?: number; to?: number }) {
  const reduce = useReducedMotion();
  const [val, setVal] = useState(reduce ? to : from);
  useEffect(() => {
    if (reduce) { setVal(to); return; }
    const c = animate(from, to, { duration: 2.8, delay: 0.8, ease: [0.16, 1, 0.3, 1], onUpdate: setVal });
    return () => c.stop();
  }, [from, to, reduce]);
  const s = (Math.round(val * 10) / 10).toFixed(1).padStart(4, "0");

  return (
    <div className="w-[260px] rounded-2xl border border-white/10 bg-gradient-to-br from-[#13204d] to-[#070d24] p-4 font-mono text-[10px] uppercase tracking-[.16em] text-[#8fa0c8] shadow-[0_30px_60px_-24px_rgba(0,0,0,.7)]" aria-hidden="true">
      <div className="flex items-center justify-between">
        <span>Supply water</span>
        <span className="flex items-center gap-1.5"><i className="size-2 animate-pulse-dot rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />Comp</span>
      </div>
      <div className="my-3 flex h-[64px] items-end gap-0.5">
        <Digit ch={s[0]} />
        <Digit ch={s[1]} dot />
        <Digit ch={s[3]} />
        <span className="ml-1.5 self-start font-display text-lg normal-case tracking-normal text-sky">°C</span>
      </div>
      <div className="flex items-center justify-between">
        <span>Chiller running</span>
        <span className="text-[#c9d6f5]">Set 07.0</span>
      </div>
    </div>
  );
}
