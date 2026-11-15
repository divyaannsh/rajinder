import Image from "next/image";
import Link from "next/link";
import { ArrowRight, MessageCircle, Phone } from "lucide-react";
import type { ReactNode } from "react";
import { certifications, company } from "@/data/site";
import { Reveal } from "./Motion";
import { KenBurns, MaskText } from "./Fx";

export function Eyebrow({ children, light = false }: { children: ReactNode; light?: boolean }) {
  return (
    <p className={`mb-4 inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-[12px] font-semibold uppercase tracking-[.14em] ${
      light ? "border-white/15 bg-white/5 text-sky" : "border-brand/15 bg-brand/5 text-brand"}`}>
      <span className={`size-1.5 rounded-full ${light ? "bg-sky" : "bg-brand"}`} />
      {children}
    </p>
  );
}

export function SectionHeading({ eyebrow, title, intro, light = false, center = false }: {
  eyebrow: string; title: ReactNode; intro?: ReactNode; light?: boolean; center?: boolean;
}) {
  return (
    <Reveal className={`mb-12 max-w-3xl md:mb-16 ${center ? "mx-auto text-center" : ""}`}>
      <Eyebrow light={light}>{eyebrow}</Eyebrow>
      <h2 className={`text-[clamp(2rem,4vw,3.2rem)] font-bold leading-[1.08] ${light ? "text-white" : "text-ink"}`}><MaskText>{title}</MaskText></h2>
      {intro && <p className={`mt-5 text-lg leading-relaxed ${light ? "text-white/70" : "text-steel"}`}>{intro}</p>}
    </Reveal>
  );
}

export function CertMarquee() {
  const row = [...certifications, ...certifications];
  return (
    <div className="relative overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]" aria-label="Certifications">
      <div className="flex w-max animate-marquee gap-4 hover:[animation-play-state:paused]">
        {row.map((c, i) => (
          <div key={i} className="keep-white flex h-20 items-center gap-3 rounded-2xl border border-line bg-white px-5" aria-hidden={i >= certifications.length}>
            <Image src={c.src} alt={i < certifications.length ? c.name : ""} width={64} height={56} className="h-12 w-auto object-contain" />
            <span className="whitespace-nowrap text-sm font-semibold text-ink">{c.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function PageHero({ eyebrow, title, intro, image = "/images/page-header.webp", crumb }: {
  eyebrow: string; title: string; intro?: string; image?: string; crumb: string;
}) {
  return (
    <section className="relative isolate overflow-hidden bg-ink text-white">
      <KenBurns src={image} className="-z-20 opacity-30" />
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(60%_80%_at_15%_30%,rgba(31,79,216,.45),transparent_60%),linear-gradient(90deg,#07112b_30%,rgba(7,17,43,.55))]" />
      <div className="grid-lines absolute inset-0 -z-10 opacity-60" />
      <div className="container-x py-[clamp(64px,10vw,120px)]">
        <nav aria-label="Breadcrumb" className="mb-6 text-sm text-white/60">
          <Link href="/" className="text-white hover:text-sky">Home</Link> <span className="mx-2">/</span> {crumb}
        </nav>
        <Reveal>
          <Eyebrow light>{eyebrow}</Eyebrow>
          <h1 className="max-w-4xl text-[clamp(2.4rem,6vw,4.4rem)] font-extrabold leading-[1.04]"><MaskText>{title}</MaskText></h1>
          {intro && <p className="mt-6 max-w-2xl text-lg leading-relaxed text-white/70">{intro}</p>}
        </Reveal>
      </div>
    </section>
  );
}

export function CtaBand() {
  return (
    <section className="container-x pb-[clamp(72px,9vw,128px)]">
      <Reveal>
        <div className="relative isolate overflow-hidden rounded-[32px] bg-brand px-[clamp(24px,5vw,72px)] py-[clamp(40px,6vw,72px)] text-white">
          <div className="absolute inset-0 -z-10 bg-[radial-gradient(60%_120%_at_100%_0%,rgba(56,189,248,.55),transparent_60%),radial-gradient(50%_90%_at_0%_100%,rgba(7,17,43,.6),transparent_60%)]" />
          <div className="grid-lines absolute inset-0 -z-10 opacity-70" />
          <div className="flex flex-wrap items-end justify-between gap-8">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[.16em] text-white/70">Call us for a better price</p>
              <a href={`tel:${company.phoneTel}`} className="mt-3 block font-display text-[clamp(2.2rem,5.4vw,4rem)] font-extrabold leading-none hover:text-white/90">
                {company.phoneDisplay}
              </a>
              <p className="mt-4 max-w-xl text-white/75">Share your application and required cooling capacity. We reply with a factory-direct quotation.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href="/contact/?type=quote" className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3.5 font-semibold text-ink transition hover:bg-ice">
                Request a quotation <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <a href={company.whatsapp} target="_blank" rel="noopener" className="inline-flex items-center gap-2 rounded-full border border-white/40 px-6 py-3.5 font-semibold transition hover:bg-white/10">
                <MessageCircle className="size-4" aria-hidden="true" /> WhatsApp
              </a>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

export function CallLink({ className = "" }: { className?: string }) {
  return (
    <a href={`tel:${company.phoneTel}`} className={`inline-flex items-center gap-2 font-semibold ${className}`}>
      <Phone className="size-4" aria-hidden="true" /> {company.phoneDisplay}
    </a>
  );
}
