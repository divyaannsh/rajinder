import Link from "next/link";
import { ArrowLeft, ArrowRight, LayoutGrid } from "lucide-react";

export const CONCEPTS = [
  { href: "/", key: "final", name: "Final site", line: "Chosen design: Thermal + Precision in Rajindra colours" },
  { href: "/concepts/blueprint/", key: "blueprint", name: "Blueprint", line: "Engineering drawing: grid paper, part call-outs, title block" },
  { href: "/concepts/thermal/", key: "thermal", name: "Thermal", line: "The page cools from 38 °C to 7 °C as you scroll" },
  { href: "/concepts/institutional/", key: "institutional", name: "Institutional", line: "Formal and credentials-first, for government and defence buyers" },
  { href: "/concepts/precision/", key: "precision", name: "Precision", line: "Built from the brochure: ±1 °C chart, 51 installations, model selector" },
] as const;

// Floating switcher shown on each concept so the client can step between options.
export default function ConceptBar({ current }: { current: (typeof CONCEPTS)[number]["key"] }) {
  const i = CONCEPTS.findIndex((c) => c.key === current);
  const prev = CONCEPTS[(i - 1 + CONCEPTS.length) % CONCEPTS.length];
  const next = CONCEPTS[(i + 1) % CONCEPTS.length];
  return (
    <nav aria-label="Design concepts" className="fixed bottom-4 left-1/2 z-[70] flex -translate-x-1/2 items-center gap-1 rounded-full border border-black/10 bg-white/95 p-1.5 font-sans text-[13px] text-[#07112b] shadow-[0_20px_40px_-20px_rgba(0,0,0,.45)] backdrop-blur">
      <Link href={prev.href} className="grid size-9 place-items-center rounded-full hover:bg-black/5" aria-label={`Previous: ${prev.name}`}><ArrowLeft className="size-4" /></Link>
      <Link href="/concepts/" className="flex items-center gap-2 rounded-full px-3 py-2 hover:bg-black/5">
        <LayoutGrid className="size-4" aria-hidden="true" />
        <span className="whitespace-nowrap">Concept {i + 1}/{CONCEPTS.length} · <b>{CONCEPTS[i].name}</b></span>
      </Link>
      <Link href={next.href} className="grid size-9 place-items-center rounded-full bg-[#07112b] text-white" aria-label={`Next: ${next.name}`}><ArrowRight className="size-4" /></Link>
    </nav>
  );
}
