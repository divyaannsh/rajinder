"use client";

import { useRef, type ReactNode } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";

/* The top of the home page is a cooling curve: the ground starts in deep logo indigo (38 °C) and cools
   into the site's title navy as the visitor scrolls through it. */
export default function CoolingCanvas({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const bg = useTransform(scrollYProgress, [0, 0.4, 1], ["#1a0d4f", "#28156e", "#0a2540"]);
  const glow = useTransform(scrollYProgress, [0, 0.45, 1], ["rgba(142,122,224,.40)", "rgba(103,143,213,.32)", "rgba(103,143,213,.22)"]);
  return (
    <motion.div ref={ref} style={{ backgroundColor: reduce ? "#0a2540" : bg }} className="relative isolate overflow-hidden text-white">
      <motion.div aria-hidden="true" style={{ background: glow }} className="pointer-events-none absolute -right-48 -top-48 -z-10 size-[760px] rounded-full blur-[150px]" />
      <div aria-hidden="true" className="grid-lines pointer-events-none absolute inset-0 -z-10 opacity-60 [mask-image:linear-gradient(to_bottom,#000,transparent_70%)]" />
      {children}
    </motion.div>
  );
}

/* Headline/text that rises and comes into focus. */
export function Rise({ children, delay = 0, className = "" }: { children: ReactNode; delay?: number; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.div className={className} initial={reduce ? false : { opacity: 0, y: 36, filter: "blur(8px)" }} whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "-80px" }} transition={{ duration: 0.9, delay, ease: [0.22, 1, 0.36, 1] }}>
      {children}
    </motion.div>
  );
}
