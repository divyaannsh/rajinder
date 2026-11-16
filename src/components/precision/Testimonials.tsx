"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, Quote } from "lucide-react";
import { SHOW_SAMPLE_CONTENT, sampleTestimonials } from "@/data/site";

/* Testimonial carousel. In the demo it shows SAMPLE reviews, each badged "Sample";
   with SHOW_SAMPLE_CONTENT = false the section does not render until real reviews are added. */

const INK = "#0a2540", CYAN = "#678fd5"; // secondary blue reads on the dark card

export default function Testimonials() {
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const n = sampleTestimonials.length;
  useEffect(() => {
    if (reduce || paused) return;
    const t = setTimeout(() => setI((x) => (x + 1) % n), 6500);
    return () => clearTimeout(t);
  }, [i, paused, reduce, n]);
  if (!SHOW_SAMPLE_CONTENT) return null;
  const t = sampleTestimonials[i];
  const side = [sampleTestimonials[(i + 1) % n], sampleTestimonials[(i + 2) % n]];

  return (
    <div className="grid gap-6 lg:grid-cols-[1.4fr_.6fr]" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <div className="relative flex min-h-[340px] flex-col overflow-hidden rounded-3xl p-8 text-white md:p-12" style={{ background: INK }}>
        <Quote className="size-12" style={{ color: CYAN }} aria-hidden="true" />
        <span className="absolute right-6 top-6 rounded-full bg-[#fff1cc] px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-[#8a5a00]">Sample review</span>
        <AnimatePresence mode="wait">
          <motion.figure key={i} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }} className="mt-6 flex-1">
            <blockquote className="text-[clamp(1.3rem,2.4vw,1.9rem)] font-semibold leading-snug">{t.quote}</blockquote>
            <figcaption className="mt-8 text-white/70"><b className="text-white">{t.role}</b> · {t.org}</figcaption>
          </motion.figure>
        </AnimatePresence>
        <div className="mt-8 flex items-center gap-4">
          <button type="button" onClick={() => setI((i - 1 + n) % n)} aria-label="Previous review" className="grid size-11 place-items-center rounded-full border border-white/25 hover:bg-white/10"><ArrowLeft className="size-5" /></button>
          <button type="button" onClick={() => setI((i + 1) % n)} aria-label="Next review" className="grid size-11 place-items-center rounded-full bg-white hover:bg-white/90" style={{ color: INK }}><ArrowRight className="size-5" /></button>
          <div className="ml-2 flex gap-1.5" aria-hidden="true">
            {sampleTestimonials.map((_, k) => <span key={k} className="h-1.5 rounded-full transition-all" style={{ width: k === i ? 28 : 8, background: k === i ? CYAN : "rgba(255,255,255,.3)" }} />)}
          </div>
        </div>
      </div>
      <div className="hidden flex-col gap-4 lg:flex">
        {side.map((s, k) => (
          <button key={`${i}-${k}`} type="button" onClick={() => setI((i + 1 + k) % n)} className="flex-1 rounded-3xl border border-[#dfe5ee] bg-white p-6 text-left transition hover:border-[#234982]">
            <p className="line-clamp-4 text-[#4c5966]">&ldquo;{s.quote}&rdquo;</p>
            <p className="mt-4 text-sm"><b>{s.role}</b> · <span className="text-[#56636f]">{s.org}</span></p>
          </button>
        ))}
      </div>
    </div>
  );
}
