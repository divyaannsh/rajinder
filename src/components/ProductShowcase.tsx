"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Check } from "lucide-react";
import { products } from "@/data/site";
import { Tilt } from "./Fx";

// Products as tabs: pick one on the left, the large view on the right changes.
export default function ProductShowcase() {
  const [i, setI] = useState(0);
  const p = products[i];
  return (
    <div className="grid gap-6 lg:grid-cols-[.9fr_1.4fr] lg:gap-10">
      <div role="tablist" aria-label="Products" className="grid content-start gap-3">
        {products.map((x, k) => (
          <button
            key={x.slug}
            role="tab"
            id={`tab-${x.slug}`}
            aria-selected={k === i}
            aria-controls="product-panel"
            onClick={() => setI(k)}
            className={`group relative flex w-full items-center gap-4 overflow-hidden rounded-2xl border p-4 text-left transition ${
              k === i ? "border-brand bg-white shadow-[0_24px_50px_-30px_rgba(31,79,216,.6)]" : "border-line bg-white/60 hover:border-brand/40 hover:bg-white"
            }`}
          >
            <span className="keep-white grid size-16 shrink-0 place-items-center rounded-xl border border-line bg-white">
              <Image src={x.image} alt="" width={64} height={64} className="size-14 object-contain" />
            </span>
            <span className="min-w-0">
              <span className={`block font-display text-lg font-bold ${k === i ? "text-brand" : "text-ink"}`}>{x.name}</span>
              <span className="mt-0.5 block text-sm leading-snug text-steel">{x.short}</span>
            </span>
            {k === i && <motion.span layoutId="tab-bar" className="absolute inset-y-3 left-0 w-1 rounded-r bg-brand" />}
          </button>
        ))}
        <Link href="/products/" className="mt-2 inline-flex items-center gap-2 px-1 font-semibold text-brand hover:gap-3">
          View all products <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </div>

      <div id="product-panel" role="tabpanel" aria-labelledby={`tab-${p.slug}`} className="relative overflow-hidden rounded-[28px] border border-line bg-white">
        <AnimatePresence mode="wait">
          <motion.div
            key={p.slug}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="grid md:grid-cols-[1.1fr_1fr]"
          >
            <Tilt max={8} className="keep-white relative grid place-items-center bg-[radial-gradient(70%_70%_at_50%_45%,#eef3fb,#fff)] p-8">
              <motion.div initial={{ scale: 0.92, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }} className="w-full">
                <Image src={p.image} alt={p.name} width={640} height={520} className="h-[300px] w-full object-contain md:h-[380px]" />
              </motion.div>
            </Tilt>
            <div className="flex flex-col p-7 md:p-9">
              <p className="text-[12px] font-semibold uppercase tracking-[.16em] text-brand">{p.type}</p>
              <h3 className="mt-2 text-2xl font-bold">{p.name}</h3>
              <p className="mt-4 leading-relaxed text-steel">{p.description.join(" ")}</p>
              <ul className="mt-6 grid gap-2.5">
                {p.uses.map((u) => (
                  <li key={u} className="flex items-center gap-2.5 text-[15px]">
                    <span className="grid size-5 place-items-center rounded-full bg-brand/10 text-brand"><Check className="size-3.5" aria-hidden="true" /></span>{u}
                  </li>
                ))}
              </ul>
              <div className="mt-auto flex flex-wrap gap-3 pt-8">
                <Link href={`/contact/?type=quote&product=${p.slug}`} className="rounded-full bg-brand px-5 py-3 text-sm font-semibold text-white hover:bg-brand-600">Ask for a price</Link>
                <Link href={`/products/${p.slug}/`} className="rounded-full border border-line px-5 py-3 text-sm font-semibold hover:border-ink">Details</Link>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
