import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CONCEPTS } from "./ConceptBar";

// The page the client opens to compare and pick a design.
export default function ConceptsIndex() {
  return (
    <main className="min-h-screen bg-[#f4f6fa] font-sans text-[#07112b]">
      <div className="mx-auto max-w-[1240px] px-[clamp(16px,4vw,32px)] py-[clamp(40px,6vw,80px)]">
        <Image src="/images/logo.png" alt="Rajindra Air Conditioner" width={190} height={47} className="h-auto w-[190px]" />
        <h1 className="mt-10 font-display text-[clamp(2.2rem,5vw,3.6rem)] font-extrabold leading-tight tracking-tight">Website design options</h1>
        <p className="mt-3 max-w-2xl text-lg text-[#5a6478]">The design directions shown to the client. The final site combines Thermal and Precision in Rajindra&apos;s own colours.</p>
        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {CONCEPTS.map((c, i) => (
            <Link key={c.key} href={c.href} className="group overflow-hidden rounded-3xl border border-[#dde4ef] bg-white transition hover:-translate-y-1 hover:shadow-[0_30px_60px_-40px_rgba(7,17,43,.5)]">
              <div className="relative aspect-[16/10] overflow-hidden border-b border-[#dde4ef] bg-[#e9edf4]">
                <Image src={`/images/concepts/${c.key}.png`} alt={`Preview of ${c.name}`} fill sizes="(min-width:768px) 600px, 100vw" className="object-cover object-top transition duration-700 group-hover:scale-[1.03]" />
              </div>
              <div className="flex items-start justify-between gap-4 p-6">
                <div>
                  <p className="text-sm font-semibold text-[#1f4fd8]">Option {i + 1}</p>
                  <h2 className="mt-1 font-display text-2xl font-bold">{c.name}</h2>
                  <p className="mt-1 text-[#5a6478]">{c.line}</p>
                </div>
                <ArrowUpRight className="mt-1 size-6 shrink-0 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}
