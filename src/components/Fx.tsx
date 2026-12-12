"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  AnimatePresence, motion, useMotionTemplate, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform,
} from "framer-motion";

const EASE = [0.22, 1, 0.36, 1] as const;

/* ───────────── Thin bar at the top that fills as the page scrolls ───────────── */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const x = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.3 });
  return <motion.div aria-hidden="true" style={{ scaleX: x }} className="fixed inset-x-0 top-0 z-[60] h-[3px] origin-left bg-gradient-to-r from-brand via-sky to-brand" />;
}

/* ───────────── Full-bleed hero slideshow: crossfade + slow zoom, progress bars ───────────── */
export type Slide = { src: string; caption: string };

export function HeroSlides({ slides, interval = 6500 }: { slides: Slide[]; interval?: number }) {
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (reduce || paused) return;
    const t = setTimeout(() => setI((n) => (n + 1) % slides.length), interval);
    return () => clearTimeout(t);
  }, [i, paused, reduce, interval, slides.length]);

  useEffect(() => {
    const onVis = () => setPaused(document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  return (
    <div className="absolute inset-0 -z-30" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <AnimatePresence initial={false}>
        <motion.div
          key={i}
          className="absolute inset-0"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.4, ease: "easeInOut" }}
        >
          <motion.div
            className="absolute inset-0"
            initial={reduce ? false : { scale: 1.14 }}
            animate={{ scale: 1 }}
            transition={{ duration: (interval + 1400) / 1000, ease: "linear" }}
          >
            <Image src={slides[i].src} alt="" fill priority sizes="100vw" className="object-cover" />
          </motion.div>
        </motion.div>
      </AnimatePresence>

      {/* slide controls: caption + progress bars (bottom right) */}
      <div className="absolute bottom-6 right-[clamp(16px,4vw,32px)] z-20 hidden items-end gap-5 md:flex">
        <AnimatePresence mode="wait">
          <motion.p key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.4 }}
            className="max-w-[240px] text-right text-sm text-white/75">
            {slides[i].caption}
          </motion.p>
        </AnimatePresence>
        <div className="flex gap-2" role="group" aria-label="Background photos">
          {slides.map((s, k) => (
            <button key={s.src} type="button" onClick={() => setI(k)} aria-label={`Show photo ${k + 1}: ${s.caption}`} aria-pressed={k === i}
              className="relative h-1.5 w-12 overflow-hidden rounded-full bg-white/25">
              {k === i && (
                <motion.span
                  key={`${i}-${paused}`}
                  className="absolute inset-y-0 left-0 rounded-full bg-white"
                  initial={{ width: reduce || paused ? "100%" : "0%" }}
                  animate={{ width: "100%" }}
                  transition={{ duration: reduce || paused ? 0 : interval / 1000, ease: "linear" }}
                />
              )}
              {k < i && <span className="absolute inset-0 rounded-full bg-white/70" />}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ───────────── Image that wipes open when it scrolls in, then drifts with scroll ───────────── */
export function RevealImage({ src, alt, className = "", imgClassName = "", width, height, sizes, contain = false, priority = false }: {
  src: string; alt: string; className?: string; imgClassName?: string; width: number; height: number; sizes?: string; contain?: boolean; priority?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], contain ? ["-4%", "4%"] : ["-8%", "8%"]);
  return (
    <motion.div
      ref={ref}
      className={`relative overflow-hidden ${className}`}
      initial={reduce ? false : { clipPath: "inset(12% 12% 12% 12% round 32px)", opacity: 0.4 }}
      whileInView={{ clipPath: "inset(0% 0% 0% 0% round 32px)", opacity: 1 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 1.1, ease: EASE }}
    >
      <motion.div style={reduce ? undefined : { y, scale: contain ? 1 : 1.16 }} className="h-full w-full">
        <Image src={src} alt={alt} width={width} height={height} sizes={sizes} priority={priority} className={`h-full w-full ${contain ? "object-contain" : "object-cover"} ${imgClassName}`} />
      </motion.div>
    </motion.div>
  );
}

/* ───────────── Card that tilts toward the pointer in 3D ───────────── */
export function Tilt({ children, className = "", max = 10 }: { children: ReactNode; className?: string; max?: number }) {
  const reduce = useReducedMotion();
  const rx = useSpring(0, { stiffness: 150, damping: 15 });
  const ry = useSpring(0, { stiffness: 150, damping: 15 });
  const gx = useMotionValue(50);
  const gy = useMotionValue(50);
  const glare = useMotionTemplate`radial-gradient(420px circle at ${gx}% ${gy}%, rgba(255,255,255,.35), transparent 45%)`;
  if (reduce) return <div className={className}>{children}</div>;
  return (
    <motion.div
      className={`relative [transform-style:preserve-3d] ${className}`}
      style={{ rotateX: rx, rotateY: ry, transformPerspective: 1000 }}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        ry.set((px - 0.5) * 2 * max);
        rx.set(-(py - 0.5) * 2 * max);
        gx.set(px * 100);
        gy.set(py * 100);
      }}
      onPointerLeave={() => { rx.set(0); ry.set(0); }}
    >
      {children}
      <motion.div aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-[inherit] mix-blend-soft-light" style={{ background: glare }} />
    </motion.div>
  );
}

/* ───────────── Card with a light that follows the pointer ───────────── */
export function Spotlight({ children, className = "" }: { children: ReactNode; className?: string }) {
  const x = useMotionValue(-400);
  const y = useMotionValue(-400);
  const bg = useMotionTemplate`radial-gradient(360px circle at ${x}px ${y}px, rgba(56,189,248,.18), transparent 70%)`;
  return (
    <div
      className={`group relative overflow-hidden ${className}`}
      onPointerMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); x.set(e.clientX - r.left); y.set(e.clientY - r.top); }}
      onPointerLeave={() => { x.set(-400); y.set(-400); }}
    >
      <motion.div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100" style={{ background: bg }} />
      <div className="relative">{children}</div>
    </div>
  );
}

/* ───────────── Heading that rises out of a mask ───────────── */
export function MaskText({ children, className = "", delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const reduce = useReducedMotion();
  return (
    <span className={`block overflow-hidden pb-[.1em] ${className}`}>
      <motion.span
        className="block"
        initial={reduce ? false : { y: "105%", rotate: 2 }}
        whileInView={{ y: 0, rotate: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.9, delay, ease: EASE }}
      >
        {children}
      </motion.span>
    </span>
  );
}

/* ───────────── Big text band that slides with the scroll ───────────── */
export function ScrollBand({ words, dark = false }: { words: string[]; dark?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const a = useTransform(scrollYProgress, [0, 1], ["0%", "-30%"]);
  const b = useTransform(scrollYProgress, [0, 1], ["-30%", "0%"]);
  const row = Array.from({ length: 4 }, () => words).flat();
  const line = (outline: boolean) =>
    row.map((w, i) => (
      <span key={i} className="flex items-center gap-8 pr-8">
        <span className={outline ? "text-transparent [-webkit-text-stroke:1.5px_currentColor]" : ""}>{w}</span>
        <span className={dark ? "text-sky" : "text-brand"} aria-hidden="true">✳</span>
      </span>
    ));
  return (
    <div ref={ref} aria-hidden="true" className={`overflow-hidden py-8 font-display text-[clamp(2.4rem,6vw,5rem)] font-extrabold uppercase leading-none tracking-tight ${dark ? "bg-ink text-white" : "text-ink"}`}>
      <motion.div style={{ x: a }} className="flex w-max whitespace-nowrap">{line(false)}</motion.div>
      <motion.div style={{ x: b }} className={`mt-2 flex w-max whitespace-nowrap ${dark ? "text-white/40" : "text-ink/30"}`}>{line(true)}</motion.div>
    </div>
  );
}

/* ───────────── Pinned section: vertical scroll moves a row of photos sideways ───────────── */
export type GalleryItem = { src: string; title: string; text: string };

export function ScrollGallery({ items, heading }: { items: GalleryItem[]; heading: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const x = useTransform(scrollYProgress, [0, 1], ["0%", `-${Math.max(0, items.length - 1.6) * 100 / items.length}%`]);

  const card = (it: GalleryItem, k: number) => (
    <figure key={it.src} className="relative h-[min(64vh,560px)] w-[min(78vw,640px)] shrink-0 snap-center overflow-hidden rounded-[32px] bg-navy">
      <Image src={it.src} alt={it.title} fill sizes="(min-width:768px) 640px, 78vw" className="object-cover transition duration-700 hover:scale-105" />
      <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/10 to-transparent" />
      <figcaption className="absolute inset-x-0 bottom-0 p-7 text-white">
        <span className="font-display text-sm text-sky">{String(k + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}</span>
        <b className="mt-2 block font-display text-2xl">{it.title}</b>
        <span className="mt-1 block text-white/70">{it.text}</span>
      </figcaption>
    </figure>
  );

  // Phones and reduced motion: a plain swipeable row.
  const plain = (
    <div className="container-x">
      <div className="mb-8">{heading}</div>
      <div className="-mx-4 flex snap-x snap-mandatory gap-5 overflow-x-auto px-4 pb-4">{items.map(card)}</div>
    </div>
  );
  if (reduce) return <section ref={ref} className="section-y bg-ink text-white">{plain}</section>;

  return (
    <section className="bg-ink text-white">
      <div className="section-y md:hidden">{plain}</div>
      <div ref={ref} className="relative hidden md:block" style={{ height: `${items.length * 70}vh` }}>
        <div className="sticky top-[76px] flex h-[calc(100vh-76px)] flex-col justify-center overflow-hidden">
          <div className="container-x mb-10">{heading}</div>
          <motion.div style={{ x }} className="flex gap-6 pl-[max(32px,calc((100vw-1240px)/2+32px))]">{items.map(card)}</motion.div>
        </div>
      </div>
    </section>
  );
}

/* ───────────── Line that draws across as its section scrolls through ───────────── */
export function DrawLine({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 85%", "end 45%"] });
  const s = useSpring(scrollYProgress, { stiffness: 80, damping: 20 });
  return (
    <div ref={ref} aria-hidden="true" className={`h-px bg-line ${className}`}>
      <motion.div style={{ scaleX: s }} className="h-full origin-left bg-gradient-to-r from-brand via-sky to-brand" />
    </div>
  );
}

/* ───────────── Background photo that slowly zooms out (inner page headers) ───────────── */
export function KenBurns({ src, className = "" }: { src: string; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.div className={`absolute inset-0 ${className}`} initial={reduce ? false : { scale: 1.15 }} animate={{ scale: 1 }} transition={{ duration: 9, ease: "easeOut" }}>
      {/* on phones the header is taller than the photo is wide for, so the photo is drawn about 2.2 screens wide */}
      <Image src={src} alt="" fill priority sizes="(max-width: 767px) 225vw, 100vw" className="object-cover" />
    </motion.div>
  );
}
