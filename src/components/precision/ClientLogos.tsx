"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { SHOW_SAMPLE_CONTENT, clientLogos, clientNames, unconfirmedClients, type ClientLogo } from "@/data/site";

/* Client logos on a slowly turning 3D cylinder: stacked rings that spin in alternate directions.
   Hover pauses it, drag spins it, the group buttons change which logos are on it.
   With reduced motion it does not turn by itself (dragging still works).
   ISRO, BARC etc. have no logo, so they are listed as text below, marked "To confirm" (demo only). */

const GROUPS: { key: ClientLogo["group"] | "all"; label: string }[] = [
  { key: "all", label: "All" },
  { key: "research", label: "Research & government" },
  { key: "academic", label: "IITs & universities" },
  { key: "psu", label: "PSU" },
  { key: "industry", label: "Industry & pharma" },
];

type Item = { key: string; name: string; file: string; group: ClientLogo["group"] };

const ALL: Item[] = [
  ...clientLogos.map((c) => ({ key: c.file, name: c.name, file: c.file, group: c.group })),
  ...clientNames.map((c) => ({ key: `${c.name}-${c.place ?? ""}`, name: c.place ? `${c.name}, ${c.place}` : c.name, file: c.logo, group: c.group })),
];

// Spread the groups evenly along the list, so a ring is not all IITs or all DRDO labs.
function mix(items: Item[]): Item[] {
  const by = new Map<string, Item[]>();
  items.forEach((it) => by.set(it.group, [...(by.get(it.group) ?? []), it]));
  return [...by.values()]
    .flatMap((g) => g.map((it, i) => ({ it, pos: (i + 0.5) / g.length })))
    .sort((a, b) => a.pos - b.pos)
    .map((x) => x.it);
}

// The cylinder runs edge to edge: measure the viewport width (without scrollbar) and how far the
// wrapper sits from the left edge, so the stage can step out of the page container.
function useBleed(ref: React.RefObject<HTMLDivElement | null>) {
  const [m, setM] = useState({ vw: 1280, left: 0 });
  useEffect(() => {
    const on = () => {
      const vw = document.documentElement.clientWidth;
      const left = ref.current ? ref.current.getBoundingClientRect().left : 0;
      setM((o) => (o.vw === vw && o.left === left ? o : { vw, left }));
    };
    on();
    const ro = new ResizeObserver(on);
    if (ref.current) ro.observe(ref.current);
    window.addEventListener("resize", on);
    return () => { ro.disconnect(); window.removeEventListener("resize", on); };
  }, [ref]);
  return m;
}

export default function ClientLogos({ dark = false }: { dark?: boolean }) {
  const [g, setG] = useState<(typeof GROUPS)[number]["key"]>("all");
  const wrapRef = useRef<HTMLDivElement>(null);
  const { vw, left } = useBleed(wrapRef);
  const narrow = vw < 640;
  const list = useMemo(() => mix(g === "all" ? ALL : ALL.filter((c) => c.group === g)), [g]);

  // geometry: the cylinder is as wide as the screen (its sides sit at x = ±R, which draw at scale 1)
  const R = vw / 2;
  const persp = R * (narrow ? 2.4 : 3);
  const grow = persp / (persp - R); // how much larger the front tiles draw
  const tileW = Math.round(Math.min(240, Math.max(88, vw / (narrow ? 4.4 : 8))));
  const tileH = Math.round(tileW * 0.66);
  const perRing = Math.max(6, Math.floor((2 * Math.PI * R) / (tileW * 1.12)));
  // about one slot per logo, so "All" shows few repeats; a small group gets two rings, repeated round
  const ringCount = Math.max(2, Math.round(list.length / perRing));
  const ringGap = Math.round(tileH * 0.16);
  // fill every slot, repeating logos when a group is small, so the rings have no holes
  const rings = Array.from({ length: ringCount }, (_, r) =>
    Array.from({ length: perRing }, (_, i) => list[(r * perRing + i) % list.length]));
  // pad the stage so the enlarged front of the top and bottom rings is not clipped
  const stackH = ringCount * tileH + (ringCount - 1) * ringGap;
  const padY = Math.ceil((stackH * (grow - 1)) / 2) + 16;
  // the slight downward tilt moves the rings down on screen; measured, about half of R·sin(tilt)·grow
  const TILT = 6;
  const shift = Math.round(R * Math.sin((TILT * Math.PI) / 180) * grow * 0.5);

  // rotation, written straight to the DOM each frame (no re-render)
  const ringEls = useRef<(HTMLDivElement | null)[]>([]);
  const angle = useRef(0);
  const vel = useRef(0);
  const paused = useRef(false);
  const drag = useRef<{ x: number; t: number } | null>(null);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const auto = reduce ? 0 : 5; // degrees per second
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (!drag.current) {
        angle.current += (paused.current ? 0 : auto * dt) + vel.current * dt;
        vel.current *= Math.pow(0.04, dt); // inertia after a drag
      }
      ringEls.current.forEach((el, r) => {
        if (!el) return;
        const n = Number(el.dataset.n) || 1;
        const dir = r % 2 ? -1 : 1;
        el.style.transform = `rotateY(${dir * angle.current + (r % 2) * (180 / n)}deg)`;
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const onDown = (e: React.PointerEvent) => {
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, t: performance.now() };
    vel.current = 0;
  };
  const onMove = (e: React.PointerEvent) => {
    if (!drag.current) return;
    const now = performance.now();
    const d = (e.clientX - drag.current.x) * 0.3;
    angle.current += d;
    vel.current = d / Math.max((now - drag.current.t) / 1000, 0.008);
    drag.current = { x: e.clientX, t: now };
  };
  const onUp = () => {
    drag.current = null;
    vel.current = Math.max(-240, Math.min(240, vel.current));
  };

  return (
    <div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter clients">
        {GROUPS.map((x) => (
          <button key={x.key} type="button" aria-pressed={g === x.key} onClick={() => setG(x.key)}
            className={`rounded-full border px-4 py-2 text-sm font-medium transition ${dark
              ? g === x.key ? "border-white bg-white text-[#0a2540]" : "border-white/25 text-white hover:border-white"
              : g === x.key ? "border-[#0a2540] bg-[#0a2540] text-white" : "border-[#dfe5ee] bg-white text-[#0a2540] hover:border-[#0a2540]"}`}>
            {x.label}
          </button>
        ))}
      </div>

      {/* the cylinder, full screen width */}
      <div ref={wrapRef} />
      <div
        className="relative mt-4 cursor-grab touch-pan-y select-none overflow-hidden active:cursor-grabbing [mask-image:linear-gradient(90deg,transparent,#000_3%,#000_97%,transparent)]"
        style={{ width: vw, marginLeft: -left, perspective: persp, paddingTop: Math.max(12, padY - shift), paddingBottom: padY + shift + 28 }}
        onPointerEnter={() => (paused.current = true)}
        onPointerLeave={() => { paused.current = false; onUp(); }}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        aria-hidden="true"
      >
        <div className="mx-auto flex flex-col items-center" style={{ gap: ringGap, transformStyle: "preserve-3d", transform: `rotateX(-${TILT}deg)` }}>
          {rings.map((ring, r) => {
            const step = 360 / ring.length;
            return (
              <div key={`${g}-${r}`} ref={(el) => { ringEls.current[r] = el; }} data-n={ring.length}
                className="relative" style={{ width: tileW, height: tileH, transformStyle: "preserve-3d" }}>
                {ring.map((c, i) => (
                  <div key={`${c.key}-${i}`} title={c.name}
                    className="absolute inset-0 grid place-items-center gap-1 rounded-2xl border border-[#dfe5ee] bg-white px-3 py-2 shadow-[0_18px_36px_-28px_rgba(10,26,63,.55)] [backface-visibility:hidden]"
                    style={{ transform: `rotateY(${i * step}deg) translateZ(${R}px)` }}>
                    <Image src={`/images/clients/${c.file}.png`} alt="" width={200} height={100} draggable={false} style={{ maxHeight: tileH * 0.56 }}
                      className={`w-auto max-w-full object-contain`} />
                    <span className={`line-clamp-1 text-center leading-tight text-[#56636f] ${narrow ? "text-[9px]" : "text-[12px]"}`}>{c.name}</span>
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      </div>

      {/* the same names as a plain list, for screen readers */}
      <ul className="sr-only">
        {list.map((c) => <li key={c.key}>{c.name}</li>)}
      </ul>

      {SHOW_SAMPLE_CONTENT && (g === "all" || g === "research") && (
        <p className={`mt-2 flex flex-wrap items-center gap-2 text-sm ${dark ? "text-white/80" : "text-[#0a2540]"}`}>
          <span className="rounded-full bg-[#fff1cc] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#8a5a00]">To confirm</span>
          {unconfirmedClients.join(" · ")}
        </p>
      )}
      <p className={`mt-4 text-xs ${dark ? "text-white/55" : "text-[#56636f]"}`}>Drag to turn. Logos from the Rajindra company brochure and public sources. Logos are trademarks of their owners; use on the website needs each organisation&apos;s permission.</p>
    </div>
  );
}
