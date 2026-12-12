"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Mail, Pause, Play, Quote } from "lucide-react";
import { testimonials } from "@/data/site";

/* Real customer letters (site.ts → testimonials). One letter shows on its own;
   with more than one, arrows and a counter appear to move between them. Renders nothing when the list is empty.
   Auto-rotation: a progress bar fills under the arrows and the next letter shows when it ends, so pausing
   the bar pauses the rotation too. It pauses while the pointer or keyboard focus is on the letters, while
   they are off screen, and when the pause button is pressed. With reduced motion, globals.css switches
   animations off, so the bar never ends and the letters only change with the arrows. */

const INK = "#0a2540", CYAN = "#678fd5"; // secondary blue reads on the dark card
const SECONDS = 2; // each letter stays up this long (client asked for 2 s, 12 Dec 2026)

export default function Testimonials() {
  const [i, setI] = useState(0);
  const [stopped, setStopped] = useState(false); // pause button
  const [held, setHeld] = useState(false);       // pointer over or focus inside
  const [onScreen, setOnScreen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const n = testimonials.length;

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting), { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  if (!n) return null;
  const t = testimonials[i];
  const running = n > 1 && !stopped && !held && onScreen;

  return (
    <div
      ref={box}
      className="grid gap-6 lg:grid-cols-[1.4fr_.6fr]"
      onMouseEnter={() => setHeld(true)}
      onMouseLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setHeld(false); }}
    >
      <div className="relative flex flex-col overflow-hidden rounded-3xl border border-white/10 p-8 text-white md:p-12" style={{ background: INK }}>
        <div className="flex items-start justify-between gap-4">
          <Quote className="size-12 shrink-0" style={{ color: CYAN }} aria-hidden="true" />
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-white/80">
            <Mail className="size-3.5" aria-hidden="true" /> {t.kind}
          </span>
        </div>
        <AnimatePresence mode="wait">
          <motion.figure key={i} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }} className="mt-6 flex-1">
            <blockquote className="text-[clamp(1.2rem,2.1vw,1.65rem)] font-semibold leading-snug">&ldquo;{t.quote}&rdquo;</blockquote>
            <figcaption className="mt-8 border-t border-white/15 pt-6">
              <b className="block text-lg text-white">{t.org}</b>
              {t.dept && <span className="block text-white/85">{t.dept}</span>}
              <span className="block text-white/60">{t.place}</span>
            </figcaption>
          </motion.figure>
        </AnimatePresence>
        {n > 1 && (
          <div className="mt-8 flex items-center gap-4">
            <button type="button" onClick={() => setI((i - 1 + n) % n)} aria-label="Previous letter" className="grid size-11 place-items-center rounded-full border border-white/25 hover:bg-white/10"><ArrowLeft className="size-5" /></button>
            <button type="button" onClick={() => setI((i + 1) % n)} aria-label="Next letter" className="grid size-11 place-items-center rounded-full bg-white hover:bg-white/90" style={{ color: INK }}><ArrowRight className="size-5" /></button>
            <span className="text-sm font-semibold tabular-nums text-white/60" aria-live={running ? "off" : "polite"}>{i + 1} / {n}</span>
            <span className="relative ml-1 hidden h-[3px] min-w-12 flex-1 overflow-hidden rounded-full bg-white/15 motion-safe:block" aria-hidden="true">
              <span
                key={i}
                onAnimationEnd={() => setI((k) => (k + 1) % n)}
                className="absolute inset-0 origin-left rounded-full"
                style={{ background: CYAN, animation: `letter-progress ${SECONDS}s linear forwards`, animationPlayState: running ? "running" : "paused" }}
              />
            </span>
            <button type="button" onClick={() => setStopped((v) => !v)} aria-label={stopped ? "Play letters automatically" : "Pause automatic letters"} aria-pressed={stopped} className="hidden size-9 place-items-center rounded-full border border-white/25 text-white/80 hover:bg-white/10 motion-safe:grid">
              {stopped ? <Play className="size-4" /> : <Pause className="size-4" />}
            </button>
          </div>
        )}
      </div>

      <aside className="flex flex-col rounded-3xl border border-[#dfe5ee] bg-white p-6 text-[#0a2540] md:p-8" aria-label="About this letter">
        {t.logo && (
          <div className="keep-white mb-6 flex h-24 items-center justify-center rounded-2xl border border-[#dfe5ee] bg-white px-6 py-3">
            {/* fills the box: wide wordmarks fit its width, round emblems its height */}
            <Image src={t.logo} alt={t.org} width={480} height={128} sizes="240px" className="h-full w-full object-contain" />
          </div>
        )}
        <dl className="grid gap-5">
          {([
            ["Customer", `${t.org}, ${t.place}`],
            ["Department", t.dept],
            ["Equipment", t.equipment],
            ["Supplied", t.supplied],
            ["Service", t.service],
            ["In use", t.inUse],
          ].filter(([, v]) => v) as [string, string][]).map(([k, v]) => (
            <div key={k}>
              <dt className="text-xs font-semibold uppercase tracking-[.16em] text-[#56636f]">{k}</dt>
              <dd className="mt-1 text-lg font-semibold leading-snug">{v}</dd>
            </div>
          ))}
        </dl>
      </aside>
    </div>
  );
}
