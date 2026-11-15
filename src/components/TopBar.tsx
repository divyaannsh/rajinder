"use client";

import { useEffect, useState } from "react";
import { Contrast, Mail, Phone } from "lucide-react";
import { company } from "@/data/site";

type A11y = { size: number; contrast: boolean };
const KEY = "rajindra-a11y";
const SIZES = [87.5, 100, 112.5, 125];

// Text size and high-contrast controls, as government websites provide (GIGW).
export default function TopBar() {
  const [a11y, setA11y] = useState<A11y>({ size: 100, contrast: false });

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || "null") as A11y | null;
      if (saved && SIZES.includes(saved.size)) setA11y(saved);
    } catch { /* storage unavailable: defaults apply */ }
  }, []);

  useEffect(() => {
    document.documentElement.style.fontSize = `${a11y.size}%`;
    document.documentElement.classList.toggle("hc", a11y.contrast);
    try { localStorage.setItem(KEY, JSON.stringify(a11y)); } catch { /* ignore */ }
  }, [a11y]);

  const step = (d: number) =>
    setA11y((s) => ({ ...s, size: SIZES[Math.min(SIZES.length - 1, Math.max(0, SIZES.indexOf(s.size) + d))] }));

  const btn = "grid h-7 min-w-7 place-items-center rounded-md border border-white/25 px-1.5 text-[12px] font-semibold transition hover:bg-white/10";

  return (
    <div className="bg-ink text-[13px] text-white/80">
      <div className="container-x flex h-10 items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-5">
          <a href={`tel:${company.phoneTel}`} className="flex items-center gap-1.5 text-white hover:text-sky">
            <Phone className="size-3.5" aria-hidden="true" />{company.phoneDisplay}
          </a>
          <a href={`mailto:${company.email}`} className="hidden items-center gap-1.5 text-white hover:text-sky sm:flex">
            <Mail className="size-3.5" aria-hidden="true" />{company.email}
          </a>
          <span className="hidden lg:inline">{company.hours}</span>
        </div>
        <div className="flex items-center gap-1" role="group" aria-label="Accessibility">
          <button type="button" className={btn} onClick={() => step(-1)} aria-label="Decrease text size">A−</button>
          <button type="button" className={`${btn} ${a11y.size === 100 ? "bg-white text-ink hover:bg-white" : ""}`}
            onClick={() => setA11y((s) => ({ ...s, size: 100 }))} aria-label="Normal text size" aria-pressed={a11y.size === 100}>A</button>
          <button type="button" className={btn} onClick={() => step(1)} aria-label="Increase text size">A+</button>
          <button type="button" className={`${btn} ${a11y.contrast ? "bg-white text-ink hover:bg-white" : ""}`}
            onClick={() => setA11y((s) => ({ ...s, contrast: !s.contrast }))} aria-label="High contrast" aria-pressed={a11y.contrast}>
            <Contrast className="size-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
