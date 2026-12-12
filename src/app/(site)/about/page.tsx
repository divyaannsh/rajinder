import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { CertMarquee, CtaBand, PageHero, SectionHeading } from "@/components/Blocks";
import { Counter, Reveal } from "@/components/Motion";
import { RevealImage, ScrollBand, Tilt } from "@/components/Fx";
import { certifications, founder, heritage, installs } from "@/data/site";

export const metadata: Metadata = {
  title: "About us",
  description: "Rajindra Airconditioners is an MSME-registered manufacturer of industrial water chillers and cooling systems in Greater Noida.",
};

export default function About() {
  return (
    <>
      <PageHero crumb="About us" eyebrow="Industrial cooling solutions manufacturer" title="Industrial cooling solutions you can trust" />

      <section className="container-x section-y grid items-center gap-14 lg:grid-cols-[1.1fr_.9fr]">
        <div>
          <SectionHeading eyebrow="Welcome" title="Built for the demands of modern industry" />
          <Reveal>
            <p className="mb-4 text-lg leading-relaxed">Rajindra Airconditioners was incorporated in {heritage.since}. We manufacture, supply and export industrial water chillers and commercial air conditioning systems, and also provide chiller accessories and panel air conditioners.</p>
            <p className="text-lg leading-relaxed">Rajindra Airconditioners is a leading manufacturer and supplier of high-quality industrial water chillers and advanced cooling systems, designed to meet the demanding needs of modern industries. With a strong focus on engineering excellence, we deliver reliable, energy-efficient, and performance-driven cooling solutions for process and machine applications.</p>
            <p className="mt-4 leading-relaxed text-steel">Our products are built using premium components and robust designs to ensure consistent temperature control, long operational life, and dependable performance in challenging industrial environments. From compact portable chillers to customized process cooling systems, we are committed to providing solutions that enhance productivity and operational efficiency.</p>
            <p className="mt-4 leading-relaxed text-steel">Driven by quality, innovation, and customer satisfaction, Rajindra Airconditioners continues to support industries with cooling systems that perform reliably and efficiently over the long term.</p>
            <div className="mt-10 flex flex-wrap gap-x-12 gap-y-6">
              <div><p className="font-display text-5xl font-extrabold text-brand">{heritage.since}</p><p className="mt-2 text-steel">Incorporated</p></div>
              <div><p className="font-display text-5xl font-extrabold text-brand"><Counter to={Number(heritage.clients)} /></p><p className="mt-2 text-steel">Clients in India &amp; overseas</p></div>
              <div><p className="font-display text-5xl font-extrabold text-brand"><Counter to={installs.length} /></p><p className="mt-2 text-steel">Reference installations</p></div>
            </div>
          </Reveal>
        </div>
        <Reveal delay={0.1} className="keep-white rounded-[32px] border border-line bg-[radial-gradient(70%_70%_at_50%_45%,#eef3fb,#fff)] p-8">
          <Tilt max={8}><Image src="/images/chiller-portable.webp" alt="Rajindra industrial water chiller" width={1100} height={733} sizes="(min-width: 1024px) 440px, 90vw" className="w-full object-contain" /></Tilt>
        </Reveal>
      </section>

      <section className="section-y bg-ice">
        <div className="container-x grid items-center gap-14 lg:grid-cols-2">
          <RevealImage src="/images/hero-plant.webp" alt="Rajindra chillers at an industrial plant" width={1600} height={1066} sizes="(min-width: 1024px) 650px, 100vw" className="h-[420px] rounded-[32px]" />
          <div>
            <SectionHeading eyebrow="Infrastructure & quality" title="Made and tested in our Greater Noida factory" intro="Every chiller and air conditioning system is designed and built in-house at UPSIDC Site A, Ecotech III, Greater Noida, giving complete control over design, quality, and performance." />
            <Reveal>
              <ul className="grid gap-3">
                {["In-house design and manufacturing", "Premium-grade components", "Every new unit tested for efficiency, durability and reliability", "Manufacturer warranty"].map((t) => (
                  <li key={t} className="flex items-center gap-3"><span className="grid size-6 place-items-center rounded-full bg-brand text-white"><Check className="size-4" aria-hidden="true" /></span>{t}</li>
                ))}
              </ul>
            </Reveal>
          </div>
        </div>
      </section>

      <ScrollBand dark words={["CE", "UKCA", "ISO 9001:2015", "ISO 14001:2015", "ISO 45001:2018", "MSME registered", "QRO certified"]} />

      <section className="container-x section-y">
        <SectionHeading center eyebrow="Certified & trusted manufacturer" title="CE, UKCA & ISO certified MSME manufacturer" intro="Rajindra Airconditioners operates as a fully compliant MSME-registered manufacturer, adhering to internationally recognised quality and safety standards including CE, UKCA, ISO 9001 (quality), ISO 14001 (environment), ISO 45001 (occupational health & safety) and QRO certifications. We proudly work with reputed brands and industrial partners, delivering cooling systems that meet both domestic and international requirements." />
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {certifications.map((c, i) => (
            <Reveal key={c.name} delay={i * 0.05} className="keep-white grid place-items-center gap-3 rounded-3xl border border-line bg-white p-6 text-center">
              <Image src={c.src} alt={c.name} width={120} height={100} className="h-20 w-auto object-contain" />
              <span className="text-sm font-semibold">{c.name}</span>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="section-y bg-ink text-white">
        <div className="container-x grid items-center gap-12 md:grid-cols-[340px_1fr]">
          <RevealImage src={founder.photo} alt={`${founder.name}, ${founder.role}`} width={600} height={759} sizes="(min-width: 768px) 400px, 100vw" className="aspect-[4/5] w-full rounded-3xl" />
          <Reveal delay={0.1}>
            <p className="text-sm font-semibold uppercase tracking-[.16em] text-sky">{founder.role}</p>
            <h2 className="mt-2 text-4xl font-extrabold">{founder.name}</h2>
            <p className="mt-6 font-display text-[clamp(1.3rem,2.4vw,1.9rem)] leading-snug text-white/85">{founder.quote}</p>
            <Link href="/contact/" className="mt-8 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3.5 font-semibold text-ink">Contact us <ArrowRight className="size-4" aria-hidden="true" /></Link>
          </Reveal>
        </div>
      </section>

      <section className="pt-16"><CertMarquee /></section>
      <div className="pt-16"><CtaBand /></div>
    </>
  );
}
