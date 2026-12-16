"use client";

import { useEffect, useState, type MouseEvent } from "react";
import { motion, useReducedMotion, useScroll } from "framer-motion";
import { ArrowUp } from "lucide-react";

// "Back to top" button, bottom-left (the chat, call and WhatsApp buttons are bottom-right).
// It appears once the visitor has scrolled down a screen or so; the ring around it fills as they scroll.
const SHOW_AFTER = 600; // px scrolled before the button appears

export default function ScrollToTop() {
  const [show, setShow] = useState(false);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll();

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > SHOW_AFTER);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  function toTop(e: MouseEvent<HTMLButtonElement>) {
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    // From the keyboard (no mouse click), move focus to the top of the page too: the button hides itself.
    if (e.detail === 0) document.querySelector<HTMLElement>('a[href="#main"]')?.focus({ preventScroll: true });
  }

  return (
    <button
      type="button"
      onClick={toTop}
      aria-label="Back to top"
      title="Back to top"
      className={`fixed bottom-5 left-5 z-40 grid size-12 place-items-center rounded-full bg-white text-ink shadow-[0_14px_30px_-12px_rgba(10,37,64,.55)] ring-1 ring-line transition duration-300 hover:-translate-y-0.5 hover:text-brand focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/30 ${
        show ? "visible translate-y-0 opacity-100" : "invisible pointer-events-none translate-y-3 opacity-0"
      }`}
    >
      <svg viewBox="0 0 48 48" className="absolute inset-0 size-full -rotate-90" aria-hidden="true">
        <motion.circle cx="24" cy="24" r="22.5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" className="text-brand" style={{ pathLength: scrollYProgress }} />
      </svg>
      <ArrowUp className="relative size-5" aria-hidden="true" />
    </button>
  );
}
