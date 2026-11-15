import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, PhoneCall } from "lucide-react";
import { CtaBand, PageHero, SectionHeading } from "@/components/Blocks";
import Icon from "@/components/Icon";
import { Reveal } from "@/components/Motion";
import { afterSales, company, industries, solutions, steps } from "@/data/site";

export const metadata: Metadata = {
  title: "Services",
  description: "Industrial water chiller manufacturing, air-cooled and water-cooled chillers, portable process chillers, industrial air conditioning, installation, maintenance and repairs.",
};

export default function Services() {
  return (
    <>
      <PageHero crumb="Services" eyebrow="Air conditioning and heating specialists" title="Industrial cooling solutions" intro="Manufacturing and supply of brand-new air conditioning systems and industrial water chillers, with support from installation to emergency breakdowns." />

      <section className="container-x section-y">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {solutions.map((s, i) => (
            <Reveal key={s.title} delay={i * 0.05} className="group rounded-3xl border border-line p-8 transition hover:-translate-y-1 hover:border-brand/40 hover:shadow-[0_30px_60px_-40px_rgba(31,79,216,.6)]">
              <span className="grid size-14 place-items-center rounded-2xl bg-brand/10 text-brand transition group-hover:bg-brand group-hover:text-white"><Icon name={s.icon} className="size-7" /></span>
              <h2 className="mt-6 text-xl font-bold">{s.title}</h2>
              <p className="mt-3 leading-relaxed text-steel">{s.text}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section id="after-sales" className="scroll-mt-24 bg-ink section-y text-white">
        <div className="container-x">
          <SectionHeading light eyebrow="After-sales support" title="Installation, maintenance & repairs" intro="Support for the cooling systems we supply, from installation to emergency breakdowns." />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {afterSales.map((s, i) => (
              <Reveal key={s.title} delay={i * 0.05} className="rounded-3xl border border-white/10 bg-white/[.04] p-7">
                <Icon name={s.icon} className="size-7 text-sky" />
                <h3 className="mt-5 text-xl font-bold">{s.title}</h3>
                <p className="mt-2 text-white/65">{s.text}</p>
              </Reveal>
            ))}
          </div>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link href="/contact/?type=service" className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3.5 font-semibold text-ink">Register a service call <ArrowRight className="size-4" aria-hidden="true" /></Link>
            <a href={`tel:${company.phoneTel}`} className="inline-flex items-center gap-2 rounded-full border border-white/25 px-6 py-3.5 font-semibold"><PhoneCall className="size-4" aria-hidden="true" />{company.phoneDisplay}</a>
          </div>
        </div>
      </section>

      <section className="container-x section-y">
        <SectionHeading eyebrow="Applications" title="Industries we serve" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {industries.map((x, i) => (
            <Reveal key={x.title} delay={i * 0.05} className="flex gap-5 rounded-3xl bg-ice p-7">
              <Icon name={x.icon} className="size-8 shrink-0 text-brand" />
              <span><b className="block font-display text-lg">{x.title}</b><span className="text-steel">{x.text}</span></span>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="bg-ice section-y">
        <div className="container-x">
          <SectionHeading eyebrow="Services process" title="How it works" />
          <ol className="grid gap-4 md:grid-cols-4">
            {steps.map((s, i) => (
              <li key={s.title} className="list-none">
                <Reveal delay={i * 0.1} className="h-full rounded-3xl bg-white p-7">
                  <p className="font-display text-sm font-bold text-brand">Step {i + 1}</p>
                  <h3 className="mt-3 text-xl font-bold">{s.title}</h3>
                  <p className="mt-2 text-steel">{s.text}</p>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <div className="pt-[clamp(72px,9vw,128px)]"><CtaBand /></div>
    </>
  );
}
