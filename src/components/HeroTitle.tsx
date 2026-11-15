"use client";

import { motion, useReducedMotion } from "framer-motion";

// Headline that rises word by word on first load.
export default function HeroTitle({ lines }: { lines: { text: string; accent?: boolean }[] }) {
  const reduce = useReducedMotion();
  let n = 0;
  return (
    <h1 className="text-[clamp(2.7rem,6.6vw,5.4rem)] font-extrabold leading-[1.02] text-white">
      {lines.map((line, li) => (
        <span key={li} className="block">
          {line.text.split(" ").map((w) => {
            const d = n++ * 0.06;
            return (
              <span key={`${li}-${w}-${d}`} className="inline-block overflow-hidden pb-[.08em] align-bottom">
                <motion.span
                  className={`inline-block ${line.accent ? "bg-gradient-to-r from-sky to-[#7aa2ff] bg-clip-text text-transparent" : ""}`}
                  initial={reduce ? false : { y: "110%" }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.8, delay: 0.15 + d, ease: [0.22, 1, 0.36, 1] }}
                >
                  {w}
                </motion.span>
                {" "}
              </span>
            );
          })}
        </span>
      ))}
    </h1>
  );
}
