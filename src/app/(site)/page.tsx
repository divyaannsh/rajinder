import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, BadgeCheck, ClipboardCheck, FileText, Landmark, MapPin, PhoneCall, Quote } from "lucide-react";
import HeroTitle from "@/components/HeroTitle";
import Readout from "@/components/Readout";
import ProductShowcase from "@/components/ProductShowcase";
import Faq from "@/components/Faq";
import GovClients from "@/components/GovClients";
import ClientLogos from "@/components/precision/ClientLogos";
import Icon from "@/components/Icon";
import { Counter, Reveal } from "@/components/Motion";
import { DrawLine, HeroSlides, RevealImage, ScrollBand, ScrollGallery, Spotlight, Tilt } from "@/components/Fx";
import { CertMarquee, CtaBand, Eyebrow, SectionHeading } from "@/components/Blocks";
import { afterSales, company, founder, industries, procurement, reasons, steps, welcome } from "@/data/site";

export default function Home() {
  return (
    <>
      {/* ───────── Hero ───────── */}
      <section className="relative isolate overflow-hidden bg-ink pb-40 pt-[clamp(56px,8vw,96px)] text-white">
        <HeroSlides
          slides={[
            { src: "/images/hero-plant.webp", caption: "Process cooling for industrial plants" },
            { src: "/images/hero-control.webp", caption: "Control panels built for continuous operation" },
            { src: "/images/outdoor.webp", caption: "Outdoor installation, all seasons" },
            { src: "/images/interior.webp", caption: "Inside the factory, Greater Noida" },
          ]}
        />
        <div className="absolute inset-0 -z-20 bg-[linear-gradient(90deg,rgba(7,17,43,.92)_0%,rgba(7,17,43,.66)_45%,rgba(7,17,43,.28)_100%),radial-gradient(55%_70%_at_75%_40%,rgba(31,79,216,.45),transparent_65%)]" />
        <div className="absolute inset-x-0 bottom-0 -z-20 h-40 bg-gradient-to-t from-ink to-transparent" />
        <div className="grid-lines absolute inset-0 -z-10 [mask-image:linear-gradient(to_bottom,#000,transparent)]" />

        <div className="container-x grid items-center gap-14 lg:grid-cols-[1.15fr_.85fr]">
          <div>
            <Reveal y={12}>
              <Eyebrow light>Manufacturer · Greater Noida, Uttar Pradesh</Eyebrow>
            </Reveal>
            <HeroTitle lines={[{ text: "Making every season" }, { text: "cool & comfortable", accent: true }]} />
            <Reveal delay={0.5}>
              <p className="mt-7 max-w-xl text-lg leading-relaxed text-white/70">
                New industrial water chillers and air conditioning systems, designed and built in our own factory for
                industrial, commercial and government buyers.
              </p>
              <div className="mt-9 flex flex-wrap gap-3">
                <Link href="/contact/?type=quote" className="inline-flex items-center gap-2 rounded-full bg-brand px-7 py-4 font-semibold text-white shadow-[0_18px_40px_-14px_rgba(31,79,216,.9)] transition hover:bg-brand-600">
                  Get a quotation <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
                <Link href="/products/" className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-7 py-4 font-semibold text-white backdrop-blur transition hover:bg-white/10">
                  Explore products
                </Link>
              </div>
              <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-sm text-white/65">
                {["CE · UKCA · ISO 9001:2015", "MSME registered", "Factory-direct pricing"].map((t) => (
                  <li key={t} className="flex items-center gap-2"><BadgeCheck className="size-4 text-sky" aria-hidden="true" />{t}</li>
                ))}
              </ul>
            </Reveal>
          </div>

          <Reveal delay={0.3} className="relative mx-auto w-full max-w-[520px]">
            <div className="animate-float">
              <Tilt className="rounded-[32px]">
                <div className="keep-white relative rounded-[32px] bg-white p-5 shadow-[0_60px_120px_-40px_rgba(31,79,216,.75)]">
                  <Image src="/images/chiller-hero.webp" alt="Rajindra industrial water chiller" width={700} height={700} priority className="aspect-square w-full rounded-2xl object-contain" />
                </div>
              </Tilt>
            </div>
            <div className="absolute -bottom-10 -left-4 sm:-left-10"><Readout /></div>
            <div className="absolute -right-3 top-6 hidden rounded-2xl border border-white/10 bg-ink/90 px-4 py-3 text-sm shadow-[0_20px_40px_-20px_rgba(0,0,0,.6)] backdrop-blur-md sm:block">
              <p className="text-white/60">Built in</p>
              <p className="font-display font-bold text-white">Greater Noida</p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ───────── Numbers ───────── */}
      <section className="container-x relative z-10 -mt-24">
        <Reveal>
          <div className="grid gap-px overflow-hidden rounded-3xl border border-line bg-line shadow-[0_40px_80px_-50px_rgba(7,17,43,.6)] sm:grid-cols-2 lg:grid-cols-4">
            {[
              { n: <Counter to={850} suffix="+" />, l: "Projects completed" },
              { n: <Counter to={99} suffix="%" />, l: "Customer satisfaction" },
              { n: "In-house", l: "Design, manufacturing & testing" },
              { n: "Warranty", l: "Manufacturer warranty on every unit" },
            ].map((s, i) => (
              <div key={i} className="bg-white px-8 py-8">
                <p className="font-display text-[clamp(2rem,3.4vw,2.8rem)] font-extrabold leading-none text-brand">{s.n}</p>
                <p className="mt-3 text-[15px] text-steel">{s.l}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      {/* ───────── Certifications ───────── */}
      <section className="pt-16">
        <p className="mb-6 text-center text-[12px] font-semibold uppercase tracking-[.18em] text-steel">Certified &amp; registered</p>
        <CertMarquee />
      </section>

      {/* ───────── Government, defence & research ───────── */}
      <section className="container-x pt-[clamp(72px,9vw,128px)]">
        <SectionHeading
          eyebrow="Government, defence & research"
          title={<>Supplied to India&apos;s <span className="text-brand">most demanding</span> institutions</>}
          intro="Our chillers and cooling systems are in service with atomic research, defence, the Air Force, IITs, government R&D laboratories and the Ministry of Home Affairs."
        />
        <GovClients />
        <Reveal className="mt-6">
          <Link href="/government/" className="inline-flex items-center gap-2 font-semibold text-brand hover:gap-3">Vendor details for government buyers <ArrowRight className="size-4" aria-hidden="true" /></Link>
        </Reveal>
        <div className="mt-20">
          <SectionHeading eyebrow="Our valuable clients" title="Trusted by research, government and industry" intro="From DRDO and national laboratories to IITs, PSUs and pharma — 1500 clients across India and overseas." />
          <ClientLogos />
        </div>
      </section>

      {/* ───────── About ───────── */}
      <section className="container-x section-y grid items-center gap-14 lg:grid-cols-2">
        <Reveal className="relative">
          <div className="grid grid-cols-5 gap-4">
            <RevealImage src="/images/hero-control.webp" alt="Rajindra control panel" width={1600} height={1066} className="col-span-3 h-[420px] rounded-3xl" />
            <div className="col-span-2 grid gap-4">
              <RevealImage src="/images/factory.webp" alt="Rajindra factory entrance, Greater Noida" width={1100} height={619} className="h-[190px] rounded-3xl" />
              <div className="flex flex-col justify-end rounded-3xl bg-ink p-6 text-white">
                <MapPin className="size-6 text-sky" aria-hidden="true" />
                <p className="mt-3 font-display text-xl font-bold leading-tight">Ecotech III, Greater Noida</p>
                <p className="mt-1 text-sm text-white/60">Factory &amp; testing</p>
              </div>
            </div>
          </div>
        </Reveal>
        <div>
          <SectionHeading eyebrow="Welcome" title="Rajindra Air Conditioner" />
          <Reveal delay={0.1}>
            <p className="text-lg leading-relaxed text-ink">{welcome[0]}</p>
            <p className="mt-4 leading-relaxed text-steel">{welcome[1]} {welcome[2]}</p>
            <Link href="/about/" className="mt-8 inline-flex items-center gap-2 font-semibold text-brand hover:gap-3">
              About the company <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </Reveal>
        </div>
      </section>

      {/* ───────── Products ───────── */}
      <section className="section-y bg-ice">
        <div className="container-x">
          <SectionHeading
            eyebrow="Our products"
            title={<>Chillers engineered for <span className="text-brand">uninterrupted</span> operation</>}
            intro="Rajindra Airconditioners offers a comprehensive range of industrial water chiller products designed to deliver reliable, energy-efficient, and precise cooling for industrial and process applications."
          />
          <Reveal><ProductShowcase /></Reveal>
        </div>
      </section>

      <ScrollBand words={["Industrial water chillers", "Air-cooled", "Water-cooled", "Inverter chillers", "Process cooling", "Made in Greater Noida"]} />

      {/* ───────── Why Rajindra (bento) ───────── */}
      <section className="container-x section-y">
        <SectionHeading eyebrow="Top 6 reasons" title="Why Rajindra Air Conditioner" intro="Manufacturing expertise, quality standards and a customer-first approach make us a trusted choice for industrial and commercial cooling." />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Reveal className="relative isolate min-h-[340px] overflow-hidden rounded-3xl bg-ink p-8 text-white md:col-span-2 md:row-span-2">
            <Image src="/images/chiller-pair.webp" alt="" fill sizes="(min-width:768px) 50vw, 100vw" className="-z-20 object-cover opacity-70" />
            <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-ink/60 to-transparent" />
            <div className="flex h-full flex-col justify-end">
              <Icon name={reasons[0].icon} className="size-9 text-sky" />
              <h3 className="mt-4 text-3xl font-bold">{reasons[0].title}</h3>
              <p className="mt-3 max-w-md text-white/75">{reasons[0].text}</p>
            </div>
          </Reveal>
          {reasons.slice(1).map((r, i) => (
            <Reveal key={r.title} delay={i * 0.06} className={`rounded-3xl border border-line bg-white p-7 transition hover:-translate-y-1 hover:shadow-[0_30px_60px_-40px_rgba(7,17,43,.5)] ${i === 3 ? "lg:col-span-2" : ""}`}>
              <span className="grid size-12 place-items-center rounded-2xl bg-brand/10 text-brand"><Icon name={r.icon} className="size-6" /></span>
              <h3 className="mt-5 text-lg font-bold">{r.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-steel">{r.text}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ───────── Industries ───────── */}
      <section className="relative isolate overflow-hidden bg-ink section-y text-white">
        <div className="grid-lines absolute inset-0 -z-10" />
        <div className="absolute -right-40 top-0 -z-10 size-[600px] rounded-full bg-brand/25 blur-[120px]" />
        <div className="container-x">
          <SectionHeading light eyebrow="Applications" title="Industries we serve" intro="Our chillers and air conditioning systems cool machines, processes and buildings across these industries." />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {industries.map((x, i) => (
              <Reveal key={x.title} delay={i * 0.05}>
                <Spotlight className="h-full rounded-3xl border border-white/10 bg-white/[.04] p-7 transition hover:border-sky/40">
                  <span className="grid size-12 place-items-center rounded-2xl bg-sky/10 text-sky transition group-hover:bg-sky group-hover:text-ink"><Icon name={x.icon} className="size-6" /></span>
                  <h3 className="mt-5 text-xl font-bold">{x.title}</h3>
                  <p className="mt-2 text-white/65">{x.text}</p>
                </Spotlight>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ───────── Process ───────── */}
      <section className="container-x section-y">
        <SectionHeading eyebrow="How it works" title="From requirement to delivery" intro="Our process begins with understanding the exact cooling requirements of each application. Based on these needs, our engineering team designs a customized solution focused on performance and efficiency." />
        <div className="relative">
          <DrawLine className="absolute left-0 right-0 top-6 hidden md:block" />
          <ol className="relative grid gap-10 md:grid-cols-4 md:gap-6">
            {steps.map((s, i) => (
              <li key={s.title} className="list-none">
                <Reveal delay={i * 0.12}>
                  <span className="relative grid size-12 place-items-center rounded-full bg-brand font-display text-lg font-bold text-white ring-8 ring-white" aria-hidden="true">{i + 1}</span>
                  <h3 className="mt-6 text-xl font-bold"><span className="sr-only">Step {i + 1}: </span>{s.title}</h3>
                  <p className="mt-2 text-steel">{s.text}</p>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <ScrollGallery
        heading={<SectionHeading light eyebrow="In the field" title="Built for plants, panels and production floors" />}
        items={[
          { src: "/images/hero-plant.webp", title: "Industrial plants", text: "Process cooling alongside the plant's own equipment." },
          { src: "/images/chiller-pair.webp", title: "Twin-unit installations", text: "Two chillers side by side for larger cooling loads." },
          { src: "/images/hero-control.webp", title: "Control & monitoring", text: "Panels with on-screen control for continuous operation." },
          { src: "/images/outdoor.webp", title: "Outdoor duty", text: "Air-cooled units installed outdoors, in every season." },
          { src: "/images/interior.webp", title: "Our factory", text: "Designed, built and tested in Greater Noida." },
        ]}
      />

      {/* ───────── Government & PSU ───────── */}
      <section className="section-y bg-ice">
        <div className="container-x grid items-start gap-12 lg:grid-cols-[1fr_1.1fr]">
          <div>
            <SectionHeading eyebrow="Government & PSU buyers" title="Ready for vendor registration and tenders" intro="Registration details, certificates and a supply process that fits government purchase rules, from specification to warranty support." />
            <Reveal>
              <ul className="grid gap-4">
                {[
                  { i: <Landmark className="size-5" />, t: "Manufacturer, not trader", d: "Designed, built and tested in our own Greater Noida factory." },
                  { i: <ClipboardCheck className="size-5" />, t: "Certificates on request", d: "CE, UKCA, ISO 9001:2015 and MSME registration." },
                  { i: <FileText className="size-5" />, t: "Technical offer to your specification", d: "Capacity designed to the tender requirement." },
                ].map((x) => (
                  <li key={x.t} className="flex gap-4 rounded-2xl bg-white p-5">
                    <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-navy text-white">{x.i}</span>
                    <span><b className="block font-display">{x.t}</b><span className="text-[15px] text-steel">{x.d}</span></span>
                  </li>
                ))}
              </ul>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/government/" className="inline-flex items-center gap-2 rounded-full bg-navy px-6 py-3.5 font-semibold text-white hover:bg-navy-2">Procurement details <ArrowRight className="size-4" aria-hidden="true" /></Link>
                <Link href="/contact/?type=tender" className="rounded-full border border-navy/20 bg-white px-6 py-3.5 font-semibold text-navy hover:border-navy">Send a tender enquiry</Link>
              </div>
            </Reveal>
          </div>
          <Reveal delay={0.1}>
            <div className="overflow-hidden rounded-3xl border border-line bg-white shadow-[0_40px_80px_-50px_rgba(7,17,43,.5)]">
              <div className="flex items-center justify-between bg-navy px-6 py-4 text-white">
                <p className="font-display font-bold">Vendor details</p>
                <Link href="/government/" className="flex items-center gap-1 text-sm text-white/75 hover:text-white">Full sheet <ArrowUpRight className="size-4" aria-hidden="true" /></Link>
              </div>
              <dl className="divide-y divide-line">
                {procurement.filter((r) => r.label !== "Factory address" && r.label !== "Office address").map((r) => (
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

      {/* ───────── After-sales ───────── */}
      <section className="container-x section-y">
        <div className="grid gap-12 lg:grid-cols-[.8fr_1.2fr]">
          <div>
            <SectionHeading eyebrow="After-sales support" title="We stay with the machine after delivery" />
            <Reveal>
              <a href={`tel:${company.phoneTel}`} className="group block rounded-3xl bg-ink p-8 text-white">
                <PhoneCall className="size-8 text-sky" aria-hidden="true" />
                <p className="mt-6 text-sm uppercase tracking-[.16em] text-white/60">24 hours &amp; emergencies</p>
                <p className="mt-2 font-display text-3xl font-extrabold group-hover:text-sky">{company.phoneDisplay}</p>
              </a>
              <Link href="/contact/?type=service" className="mt-4 inline-flex items-center gap-2 font-semibold text-brand hover:gap-3">Register a service call <ArrowRight className="size-4" aria-hidden="true" /></Link>
            </Reveal>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {afterSales.map((s, i) => (
              <Reveal key={s.title} delay={i * 0.05} className="flex gap-4 rounded-3xl border border-line p-6">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand/10 text-brand"><Icon name={s.icon} className="size-5" /></span>
                <span><b className="block font-display text-lg">{s.title}</b><span className="text-[15px] text-steel">{s.text}</span></span>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ───────── Founder ───────── */}
      <section className="section-y bg-ice">
        <div className="container-x grid items-center gap-12 md:grid-cols-[360px_1fr]">
          <Reveal>
            <figure className="relative">
              <RevealImage src={founder.photo} alt={`${founder.name}, ${founder.role}`} width={600} height={759} className="aspect-[4/5] w-full rounded-3xl" />
              <figcaption className="absolute inset-x-4 bottom-4 rounded-2xl bg-white/95 px-5 py-4 backdrop-blur">
                <b className="block font-display text-lg">{founder.name}</b>
                <span className="text-sm text-steel">{founder.role}</span>
              </figcaption>
            </figure>
          </Reveal>
          <Reveal delay={0.1}>
            <Quote className="size-12 text-brand" aria-hidden="true" />
            <p className="mt-6 font-display text-[clamp(1.4rem,2.6vw,2.1rem)] font-semibold leading-snug text-ink">{founder.quote}</p>
            <Link href="/products/" className="mt-8 inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3.5 font-semibold text-white hover:bg-navy">View our products <ArrowRight className="size-4" aria-hidden="true" /></Link>
          </Reveal>
        </div>
      </section>

      {/* ───────── FAQ ───────── */}
      <section className="container-x section-y grid gap-12 lg:grid-cols-[.8fr_1.2fr]">
        <SectionHeading eyebrow="Questions" title="Frequently asked" intro={<>Not answered here? Call <a className="font-semibold text-brand" href={`tel:${company.phoneTel}`}>{company.phoneDisplay}</a>.</>} />
        <Reveal><Faq /></Reveal>
      </section>

      <CtaBand />
    </>
  );
}
