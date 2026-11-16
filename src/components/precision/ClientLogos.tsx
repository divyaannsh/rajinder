"use client";

import Image from "next/image";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { SHOW_SAMPLE_CONTENT, clientLogos, unconfirmedClients, type ClientLogo } from "@/data/site";

/* Client logos from the company brochure: a slow two-row marquee, plus a grid filtered by group.
   ISRO, BARC etc. are not in the brochure, so they appear as text tiles marked "To confirm" (demo only). */

const GROUPS: { key: ClientLogo["group"] | "all"; label: string }[] = [
  { key: "all", label: "All" },
  { key: "research", label: "Research & government" },
  { key: "academic", label: "IITs & universities" },
  { key: "psu", label: "PSU" },
  { key: "industry", label: "Industry & pharma" },
];

function Tile({ c }: { c: ClientLogo }) {
  return (
    <div className="grid h-24 w-44 shrink-0 place-items-center rounded-2xl border border-[#dfe5ee] bg-white px-4" title={c.name}>
      <Image src={`/images/clients/${c.file}.png`} alt={c.name} width={160} height={80} className="max-h-16 w-auto object-contain" />
    </div>
  );
}

export default function ClientLogos({ dark = false }: { dark?: boolean }) {
  const [g, setG] = useState<(typeof GROUPS)[number]["key"]>("all");
  const half = Math.ceil(clientLogos.length / 2);
  const rows = [clientLogos.slice(0, half), clientLogos.slice(half)];
  const list = g === "all" ? clientLogos : clientLogos.filter((c) => c.group === g);

  return (
    <div>
      {/* marquee */}
      <div className="space-y-4 [mask-image:linear-gradient(90deg,transparent,#000_6%,#000_94%,transparent)]" aria-hidden="true">
        {rows.map((row, r) => (
          <div key={r} className="overflow-hidden">
            <div className={`flex w-max gap-4 ${r ? "animate-[marquee_46s_linear_infinite_reverse]" : "animate-[marquee_40s_linear_infinite]"} hover:[animation-play-state:paused]`}>
              {[...row, ...row].map((c, i) => <Tile key={`${c.file}-${i}`} c={c} />)}
            </div>
          </div>
        ))}
      </div>

      {/* filterable grid */}
      <div className="mt-12 flex flex-wrap gap-2" role="group" aria-label="Filter clients">
        {GROUPS.map((x) => (
          <button key={x.key} type="button" aria-pressed={g === x.key} onClick={() => setG(x.key)}
            className={`rounded-full border px-4 py-2 text-sm font-medium transition ${dark
              ? g === x.key ? "border-white bg-white text-[#0a2540]" : "border-white/25 text-white hover:border-white"
              : g === x.key ? "border-[#0a2540] bg-[#0a2540] text-white" : "border-[#dfe5ee] bg-white text-[#0a2540] hover:border-[#0a2540]"}`}>
            {x.label}
          </button>
        ))}
      </div>
      <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
        <AnimatePresence mode="popLayout">
          {list.map((c) => (
            <motion.li key={c.file} layout initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.92 }} transition={{ duration: 0.25 }}
              className="group grid h-32 place-items-center gap-1 rounded-2xl border border-[#dfe5ee] bg-white p-4 transition hover:border-[#234982] hover:shadow-[0_20px_40px_-30px_rgba(10,26,63,.6)]">
              <Image src={`/images/clients/${c.file}.png`} alt={c.name} width={160} height={80} className="max-h-[72px] w-auto object-contain transition duration-300 group-hover:scale-105" />
              <span className="text-center text-[11px] leading-tight text-[#56636f]">{c.name}</span>
            </motion.li>
          ))}
          {SHOW_SAMPLE_CONTENT && (g === "all" || g === "research") && unconfirmedClients.map((n) => (
            <motion.li key={n} layout initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
              className="relative grid h-32 place-items-center rounded-2xl border border-dashed border-[#d6a74a] bg-[#fffaf0] p-4 text-center">
              <span className="text-lg font-bold text-[#0a2540]">{n}</span>
              <span className="absolute right-2 top-2 rounded-full bg-[#fff1cc] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#8a5a00]">To confirm</span>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      <p className={`mt-4 text-xs ${dark ? "text-white/55" : "text-[#56636f]"}`}>Logos as shown in the Rajindra company brochure. Logos are trademarks of their owners; use on the website needs each organisation&apos;s permission.</p>
    </div>
  );
}
