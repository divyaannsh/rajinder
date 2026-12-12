import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, BadgeCheck, Check, Phone, Quote } from "lucide-react";
import CoolingCanvas, { Rise } from "@/components/CoolingCanvas";
import Thermometer from "@/components/Thermometer";
import Faq from "@/components/Faq";
import { Counter, Reveal } from "@/components/Motion";
import { MaskText } from "@/components/Fx";
import { Eyebrow, SectionHeading } from "@/components/Blocks";
import ChillerSelector from "@/components/precision/ChillerSelector";
import ClientLogos from "@/components/precision/ClientLogos";
import InstallMap from "@/components/precision/InstallMap";
import StabilityChart from "@/components/precision/StabilityChart";
import Testimonials from "@/components/precision/Testimonials";
import {
  company, founder, govClients, heritage, industries, installs, labApplications, labReasons, procurement, products, steps, testimonials,
} from "@/data/site";

export default function Home() {
  return (
    <>
      <Thermometer />

      {/* ═════════ Cooling canvas: warm at the top, cooling to navy ═════════ */}
      <CoolingCanvas>
        {/* Hero */}
        <section className="container-x grid min-h-[calc(100svh-116px)] items-center gap-12 py-16 lg:grid-cols-[1.15fr_.85fr]">
          <div>
            <Rise><p className="text-sm font-semibold uppercase tracking-[.24em] text-frost">Ambient 38 °C · Greater Noida</p></Rise>
            <Rise delay={0.1}>
              <h1 className="mt-6 text-[clamp(3rem,7.6vw,6.6rem)] font-extrabold leading-[.94] tracking-[-.045em]">
                Outside it&apos;s <span className="bg-gradient-to-r from-lilac to-[#8e7ae0] bg-clip-text text-transparent">38°.</span><br />
                Your process<br />needs <span className="bg-gradient-to-r from-frost to-sky bg-clip-text text-transparent">7°.</span>
              </h1>
            </Rise>
            <Rise delay={0.25}>
              <p className="mt-8 max-w-xl text-lg leading-relaxed text-white/75">
                Rajindra has built industrial and laboratory water chillers since {heritage.since}. Designed, manufactured and tested in our Greater Noida factory, they hold the set point within ±1 °C, every season.
              </p>
              <div className="mt-10 flex flex-wrap gap-3">
                <Link href="/contact/?type=quote" className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-4 font-bold text-ink transition hover:bg-ice">Get a quotation <ArrowRight className="size-4" aria-hidden="true" /></Link>
                <a href="#selector" className="rounded-full border border-white/25 px-7 py-4 font-semibold transition hover:bg-white/10">Find the right chiller</a>
              </div>
              <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/70">
                {["CE · UKCA · ISO 9001", "MSME registered", `Since ${heritage.since}`].map((t) => (
                  <li key={t} className="flex items-center gap-2"><BadgeCheck className="size-4 text-frost" aria-hidden="true" />{t}</li>
                ))}
              </ul>
              <p className="mt-10 text-sm text-white/45">Scroll — the page cools to the set point.</p>
            </Rise>
          </div>
          <Rise delay={0.3} className="relative mx-auto w-full max-w-[480px]">
            <div className="absolute inset-0 -z-10 rounded-full bg-[radial-gradient(circle,rgba(103,143,213,.45),transparent_65%)] blur-2xl" />
            <div className="animate-float rounded-[40px] bg-white p-6 shadow-[0_60px_120px_-40px_rgba(0,0,0,.7)]">
              <Image src="/images/models/1.0-t.webp" alt="Rajindra 1 ton water chiller, front and side" width={1320} height={916} priority sizes="(min-width: 560px) 432px, 80vw" className="aspect-[4/3] w-full object-contain" />
            </div>
            <div className="absolute -bottom-6 -left-4 rounded-2xl border border-white/15 bg-ink/90 px-5 py-4 backdrop-blur sm:-left-10">
              <p className="text-xs uppercase tracking-[.18em] text-white/55">Temperature stability</p>
              <p className="font-display text-3xl font-extrabold">±1 °C</p>
            </div>
          </Rise>
        </section>

        {/* Institutions */}
        <section className="container-x py-[clamp(64px,9vw,128px)]">
          <Rise><p className="text-sm font-semibold uppercase tracking-[.24em] text-white/55">Cooling down · 30 °C</p></Rise>
          <Rise delay={0.1}><h2 className="mt-4 max-w-3xl text-[clamp(2.2rem,5vw,4.2rem)] font-extrabold leading-[.98]">Trusted where temperature is not negotiable.</h2></Rise>
          <div className="mt-14 grid gap-px overflow-hidden rounded-[28px] bg-white/10 sm:grid-cols-2 lg:grid-cols-3">
            {govClients.map((c, i) => (
              <Rise key={c.abbr} delay={i * 0.06} className="bg-black/20 p-8 backdrop-blur">
                <p className="font-display text-4xl font-extrabold">{c.abbr}</p>
                <p className="mt-3 font-semibold">{c.name}</p>
                <p className="text-sm text-white/55">{c.parent}</p>
              </Rise>
            ))}
          </div>
        </section>

        {/* Numbers */}
        <section className="container-x grid gap-10 py-[clamp(48px,7vw,96px)] sm:grid-cols-2 lg:grid-cols-4">
          {[
            { n: <>{heritage.since}</>, l: "Manufacturing since" },
            { n: <Counter to={Number(heritage.clients)} />, l: "Clients in India & overseas" },
            { n: <Counter to={installs.length} />, l: "Reference installations listed" },
            { n: <>±1 °C</>, l: "Temperature stability, every model" },
          ].map((s, i) => (
            <Rise key={i} delay={i * 0.08} className="border-t border-white/20 pt-6">
              <p className="font-display text-[clamp(2.8rem,5.4vw,4.6rem)] font-extrabold leading-none tracking-[-.04em]">{s.n}</p>
              <p className="mt-3 text-white/65">{s.l}</p>
            </Rise>
          ))}
        </section>

        {/* Customer letters (site.ts → testimonials) */}
        {testimonials.length > 0 && (
          <section id="reviews" className="container-x scroll-mt-24 pb-[clamp(72px,10vw,140px)] pt-[clamp(32px,5vw,64px)]">
            <Rise><p className="text-sm font-semibold uppercase tracking-[.24em] text-frost">Nearly there · 12 °C</p></Rise>
            <Rise delay={0.1}><h2 className="mb-12 mt-4 max-w-3xl text-[clamp(2rem,4.4vw,3.6rem)] font-extrabold leading-[1]">Running in labs and plants every day.</h2></Rise>
            <Testimonials />
          </section>
        )}
      </CoolingCanvas>

      {/* ═════════ Set point reached: the rest of the site is cool and light ═════════ */}

      {/* Find a chiller */}
      <section id="selector" className="scroll-mt-24 bg-ice section-y">
        <div className="container-x">
          <div className="mb-12 grid items-end gap-6 lg:grid-cols-[1fr_.8fr]">
            <SectionHeading eyebrow="Set point reached · 7.0 °C" title="Which chiller does your instrument need?" />
            <Reveal><p className="text-lg text-steel lg:pb-16">Choose the instrument and enter its heat load. We suggest a model and show where we already cool the same instrument.</p></Reveal>
          </div>
          <Reveal><ChillerSelector /></Reveal>
        </div>
      </section>

      {/* Range */}
      <section className="container-x section-y">
        <SectionHeading eyebrow="Our range" title="From lab chiller to process chiller" intro="Industrial water chillers for process and machine cooling, and recirculating chillers for laboratory instruments." />
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          <Reveal className="md:col-span-2 lg:col-span-1">
            <Link href="/products/#models" className="group flex h-full flex-col overflow-hidden rounded-3xl bg-navy text-white">
              <div className="h-[240px] overflow-hidden bg-white p-5"><Image src="/images/lab-chiller.webp" alt="Rajindra recirculating laboratory chiller" width={525} height={682} sizes="300px" className="h-full w-full object-contain transition duration-500 group-hover:scale-105" /></div>
              <div className="flex flex-1 flex-col p-6">
                <p className="text-xs font-semibold uppercase tracking-[.18em] text-frost">3.5 – 35 kW · ±1 °C</p>
                <h3 className="mt-2 text-xl font-bold">Laboratory water chillers</h3>
                <p className="mt-2 text-white/70">For XRD, XRF, PPMS and other instruments. Standard models from 0.3 to 10 ton.</p>
                <span className="mt-auto inline-flex items-center gap-2 pt-5 font-semibold">See models <ArrowRight className="size-4 transition group-hover:translate-x-1" aria-hidden="true" /></span>
              </div>
            </Link>
          </Reveal>
          {/* the industrial water chiller card is left out of the home range (client's request, 12 Dec 2026) */}
          {products.filter((p) => p.slug !== "industrial-water-chiller").map((p, i) => (
            <Reveal key={p.slug} delay={(i + 1) * 0.08}>
              <Link href={`/products/${p.slug}/`} className="group flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-white transition hover:border-brand hover:shadow-[0_30px_60px_-40px_rgba(35,73,130,.6)]">
                <div className="h-[240px] overflow-hidden bg-white p-5"><Image src={p.image} alt={p.name} width={500} height={420} sizes="300px" className="h-full w-full object-contain transition duration-500 group-hover:scale-105" /></div>
                <div className="flex flex-1 flex-col border-t border-line p-6">
                  <p className="text-xs font-semibold uppercase tracking-[.18em] text-brand">{p.type}</p>
                  <h3 className="mt-2 text-xl font-bold">{p.name}</h3>
                  <p className="mt-2 text-steel">{p.short}</p>
                  <span className="mt-auto inline-flex items-center gap-2 pt-5 font-semibold text-brand">Details <ArrowRight className="size-4 transition group-hover:translate-x-1" aria-hidden="true" /></span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Clients */}
      <section className="border-y border-line bg-white section-y">
        <div className="container-x">
          <SectionHeading eyebrow="Our valuable clients" title="Research, government and industry" intro={`From DRDO and national laboratories to IITs, PSUs and pharma — ${heritage.clients} clients across India and overseas.`} />
          <ClientLogos />
        </div>
      </section>

      {/* Installations */}
      <section className="bg-ice section-y">
        <div className="container-x">
          <div className="mb-12 grid items-end gap-6 lg:grid-cols-[1fr_.8fr]">
            <SectionHeading eyebrow="Reference installations" title="Where our chillers are running" />
            <Reveal className="lg:pb-16">
              <p className="text-lg text-steel">{installs.length} installations from our reference list — IITs, national laboratories, PSU steel plants and pharma R&amp;D.</p>
              <Link href="/installations/" className="mt-4 inline-flex items-center gap-2 font-semibold text-brand hover:gap-3">Full reference list <ArrowRight className="size-4" aria-hidden="true" /></Link>
            </Reveal>
          </div>
          <Reveal><InstallMap /></Reveal>
        </div>
      </section>

      {/* Applications + reasons */}
      <section className="container-x section-y grid gap-14 lg:grid-cols-[.95fr_1.05fr]">
        <div>
          <SectionHeading eyebrow="Application areas" title="Analytical, medical and industrial use" intro="Most water used as a coolant in laboratories is never recycled. Our recirculating chillers give instruments accurate, constant cooling and stop tap water going to waste." />
          <Reveal>
            <ul className="flex flex-wrap gap-2">
              {labApplications.map((a) => <li key={a} className="rounded-full border border-line bg-white px-4 py-2 font-mono text-sm">{a}</li>)}
            </ul>
            <div className="mt-10"><StabilityChart /></div>
          </Reveal>
        </div>
        <div>
          <Reveal><h3 className="text-2xl font-bold">5 good reasons to choose Rajindra water chillers</h3></Reveal>
          <ol className="mt-6 grid gap-3">
            {labReasons.map((r, i) => (
              <li key={r.title} className="list-none">
                <Reveal delay={i * 0.06} className="grid grid-cols-[48px_1fr] gap-4 rounded-2xl border border-line bg-white p-5 transition hover:border-brand">
                  <span className="grid size-12 place-items-center rounded-xl bg-brand font-mono text-sm font-bold text-white" aria-hidden="true">{i + 1}</span>
                  <span><b className="block text-lg">{r.title}</b><span className="text-steel">{r.text}</span></span>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Process + industries */}
      <section className="bg-ice section-y">
        <div className="container-x">
          <SectionHeading eyebrow="How it works" title="From requirement to delivery" />
          <ol className="grid gap-4 md:grid-cols-4">
            {steps.map((s, i) => (
              <li key={s.title} className="list-none">
                <Reveal delay={i * 0.1} className="relative h-full rounded-3xl bg-white p-7">
                  <span className="font-display text-5xl font-extrabold text-sky/40" aria-hidden="true">0{i + 1}</span>
                  <h3 className="mt-3 text-xl font-bold"><span className="sr-only">Step {i + 1}: </span>{s.title}</h3>
                  <p className="mt-2 text-steel">{s.text}</p>
                </Reveal>
              </li>
            ))}
          </ol>
          <Reveal className="mt-12">
            <p className="mb-4 font-semibold">Industries we serve</p>
            <ul className="flex flex-wrap gap-2">
              {industries.map((x) => <li key={x.title} className="rounded-full bg-white px-5 py-2.5">{x.title}</li>)}
            </ul>
          </Reveal>
        </div>
      </section>

      {/* Government & PSU */}
      <section className="relative isolate overflow-hidden bg-navy section-y text-white">
        <div className="grid-lines absolute inset-0 -z-10 opacity-70" />
        <div className="absolute -left-40 bottom-0 -z-10 size-[560px] rounded-full bg-brand/40 blur-[130px]" />
        <div className="container-x grid items-start gap-12 lg:grid-cols-[1fr_1.1fr]">
          <div>
            <SectionHeading light eyebrow="Government & PSU buyers" title="Ready for vendor registration and tenders" intro="Registration details, certificates and a supply process that fits government purchase rules, from specification to warranty support." />
            <Reveal className="flex flex-wrap gap-3">
              <Link href="/government/" className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3.5 font-semibold text-ink">Vendor details <ArrowRight className="size-4" aria-hidden="true" /></Link>
              <Link href="/contact/?type=tender" className="rounded-full border border-white/30 px-6 py-3.5 font-semibold">Send a tender enquiry</Link>
            </Reveal>
          </div>
          <Reveal delay={0.1}>
            <div className="overflow-hidden rounded-3xl bg-white text-ink shadow-[0_40px_80px_-40px_rgba(0,0,0,.6)]">
              <div className="flex items-center justify-between bg-brand px-6 py-4 text-white">
                <p className="font-bold">Vendor details</p>
                <Link href="/government/" className="flex items-center gap-1 text-sm text-white/80 hover:text-white">Full sheet <ArrowUpRight className="size-4" aria-hidden="true" /></Link>
              </div>
              <dl className="divide-y divide-line">
                {procurement.filter((r) => !/address/i.test(r.label)).map((r) => (
                  <div key={r.label} className="grid gap-1 px-6 py-4 sm:grid-cols-[.9fr_1.1fr] sm:gap-4">
                    <dt className="text-sm font-semibold text-steel">{r.label}</dt>
                    <dd className="text-[15px]">{r.fillIn ? <span className="fill-in">{r.value}</span> : r.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </Reveal>
        </div>
      </section>

      {/* About / founder */}
      <section className="container-x section-y grid items-center gap-12 md:grid-cols-[320px_1fr]">
        <Reveal>
          <figure className="relative">
            <Image src={founder.photo} alt={`${founder.name}, CEO`} width={600} height={759} sizes="(min-width: 768px) 320px, 100vw" className="aspect-[4/5] w-full rounded-3xl object-cover" />
            <figcaption className="absolute inset-x-4 bottom-4 rounded-2xl bg-white/95 px-5 py-3 backdrop-blur"><b className="block">{founder.name}</b><span className="text-sm text-steel">{founder.role}</span></figcaption>
          </figure>
        </Reveal>
        <div>
          <Reveal><Eyebrow>About us</Eyebrow></Reveal>
          <h2 className="text-[clamp(2rem,4vw,3.2rem)] font-extrabold leading-[1.06]"><MaskText>Manufacturing chillers since {heritage.since}</MaskText></h2>
          <Reveal delay={0.1}>
            <Quote className="mt-6 size-9 text-sky" aria-hidden="true" />
            <p className="mt-3 text-lg leading-relaxed text-steel">Rajindra Airconditioners was incorporated in 1997. We manufacture, supply and export industrial water chillers and commercial air conditioning systems known for hassle-free performance, long service life and low cost of maintenance — backed by after-sales service for {heritage.clients} clients across India and overseas.</p>
            <ul className="mt-6 grid gap-2 sm:grid-cols-2">
              {["In-house design & manufacturing", "Every unit tested before delivery", "CE · UKCA · ISO 9001 · MSME", "Installation & after-sales support"].map((t) => (
                <li key={t} className="flex items-center gap-2.5"><Check className="size-4 text-brand" aria-hidden="true" />{t}</li>
              ))}
            </ul>
            <Link href="/about/" className="mt-8 inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3.5 font-semibold text-white hover:bg-brand">About the company <ArrowRight className="size-4" aria-hidden="true" /></Link>
          </Reveal>
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-ice section-y">
        <div className="container-x grid gap-12 lg:grid-cols-[.8fr_1.2fr]">
          <SectionHeading eyebrow="Questions" title="Frequently asked" intro={<>Not answered here? Call <a className="font-semibold text-brand" href={`tel:${company.phoneTel}`}>{company.phoneDisplay}</a>.</>} />
          <Reveal><Faq /></Reveal>
        </div>
      </section>

      {/* Set point CTA */}
      <section className="container-x py-[clamp(72px,9vw,128px)]">
        <Reveal>
          <div className="relative isolate overflow-hidden rounded-[40px] bg-ink px-[clamp(24px,6vw,80px)] py-[clamp(40px,6vw,80px)] text-white">
            <div className="absolute inset-0 -z-10 bg-[radial-gradient(60%_120%_at_100%_0%,rgba(103,143,213,.5),transparent_60%),radial-gradient(50%_90%_at_0%_100%,rgba(40,21,110,.8),transparent_60%)]" />
            <div className="grid-lines absolute inset-0 -z-10 opacity-60" />
            <p className="text-sm font-semibold uppercase tracking-[.24em] text-frost">Set point reached · 7.0 °C</p>
            <h2 className="mt-4 text-[clamp(2.4rem,6vw,5rem)] font-extrabold leading-[.95] tracking-[-.04em]">Tell us your load.<br />We&apos;ll hold the temperature.</h2>
            <div className="mt-10 flex flex-wrap items-center gap-5">
              <a href={`tel:${company.phoneTel}`} className="inline-flex items-center gap-3 rounded-full bg-white px-7 py-4 text-lg font-bold text-ink"><Phone className="size-5" aria-hidden="true" />{company.phoneDisplay}</a>
              <Link href="/contact/?type=quote" className="rounded-full border border-white/30 px-7 py-4 text-lg font-semibold hover:bg-white/10">Request a quotation</Link>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
