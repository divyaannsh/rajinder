import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CtaBand, PageHero } from "@/components/Blocks";
import { Reveal } from "@/components/Motion";
import { Tilt } from "@/components/Fx";
import { downloads, gallery, models, specSheet, products } from "@/data/site";
import ModelPicker from "@/components/precision/ModelPicker";
import { Download, FileText } from "lucide-react";
import { SectionHeading } from "@/components/Blocks";

export const metadata: Metadata = {
  title: "Products",
  description: "Industrial water chillers, inverter water chillers and industrial air-cooled chillers manufactured by Rajindra Airconditioners.",
};

export default function Products() {
  return (
    <>
      <PageHero
        crumb="Products"
        eyebrow="Industrial water chiller products"
        title="Chillers built for process and machine cooling"
        intro="A comprehensive range of industrial water chillers designed to deliver reliable, energy-efficient, and precise cooling for industrial and process applications."
        image="/images/page-header-products.webp"
      />
      <section className="container-x section-y grid gap-8">
        {products.map((p, i) => (
          <Reveal key={p.slug}>
            <article id={p.slug} className="grid scroll-mt-28 overflow-hidden rounded-[32px] border border-line bg-white md:grid-cols-2">
              <div className={`keep-white grid place-items-center bg-[radial-gradient(70%_70%_at_50%_45%,#eef3fb,#fff)] p-10 ${i % 2 ? "md:order-2" : ""}`}>
                <Tilt max={8} className="w-full"><Image src={p.image} alt={p.name} width={640} height={560} sizes="(min-width: 768px) 510px, 90vw" className="h-[320px] w-full object-contain" /></Tilt>
              </div>
              <div className="flex flex-col justify-center p-[clamp(24px,4vw,56px)]">
                <p className="text-[12px] font-semibold uppercase tracking-[.16em] text-brand">Best seller · {p.type}</p>
                <h2 className="mt-3 text-[clamp(1.8rem,3vw,2.6rem)] font-extrabold leading-tight">{p.name}</h2>
                <p className="mt-4 leading-relaxed text-steel">{p.description.join(" ")}</p>
                <dl className="mt-6 grid grid-cols-2 gap-3 text-sm">
                  <div className="rounded-2xl bg-ice p-4"><dt className="text-steel">Application</dt><dd className="mt-1 font-semibold">{p.application}</dd></div>
                  <div className="rounded-2xl bg-ice p-4"><dt className="text-steel">Capacity</dt><dd className="mt-1 font-semibold">As per requirement</dd></div>
                </dl>
                <div className="mt-8 flex flex-wrap gap-3">
                  <Link href={`/contact/?type=quote&product=${p.slug}`} className="rounded-full bg-brand px-6 py-3.5 font-semibold text-white hover:bg-brand-600">Ask for a price</Link>
                  <Link href={`/products/${p.slug}/`} className="inline-flex items-center gap-2 rounded-full border border-line px-6 py-3.5 font-semibold hover:border-ink">Details <ArrowRight className="size-4" aria-hidden="true" /></Link>
                </div>
              </div>
            </article>
          </Reveal>
        ))}
      </section>
      <section id="models" className="scroll-mt-24 bg-ink section-y text-white">
        <div className="container-x">
          <SectionHeading light eyebrow="Laboratory water chillers · ±1 °C" title="Choose a model" intro="Recirculating chillers for XRD, XRF, PPMS and other instruments. Standard specifications; larger and custom capacities are built to order." />
          <Reveal><ModelPicker /></Reveal>
        </div>
      </section>

      <section id="gallery" className="container-x scroll-mt-24 section-y">
        <SectionHeading eyebrow="Gallery" title="Chillers from our factory" intro="Units built and tested at our Greater Noida factory before dispatch. Click a photo to see it full size." />
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {gallery.map((g, i) => (
            <Reveal key={g.src} delay={(i % 6) * 0.04}>
              <a href={g.src} target="_blank" rel="noopener" className="keep-white group block aspect-[4/5] overflow-hidden rounded-2xl border border-line bg-white" aria-label={`${g.alt} (full size)`}>
                <Image src={g.src} alt={g.alt} width={600} height={750} sizes="(min-width: 1024px) 300px, (min-width: 640px) 45vw, 70vw" className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]" />
              </a>
            </Reveal>
          ))}
        </div>
      </section>

      <section id="downloads" className="scroll-mt-24 bg-ice section-y">
        <div className="container-x">
        <SectionHeading eyebrow="Downloads" title="Company profile, brochure and spec sheets" />
        <div className="grid gap-4 md:grid-cols-3">
          {downloads.map((d) => (
            <a key={d.file} href={d.file} download className="group flex items-center gap-5 rounded-2xl border border-line bg-white p-6 transition hover:border-brand">
              <span className="grid size-14 shrink-0 place-items-center rounded-xl bg-[#fde8e8] text-[#b42318]"><FileText className="size-7" aria-hidden="true" /></span>
              <span className="flex-1"><b className="block text-lg">{d.title}</b><span className="text-steel">{d.note}</span></span>
              <Download className="size-5 text-brand transition group-hover:translate-y-0.5" aria-hidden="true" />
            </a>
          ))}
        </div>
        <p className="mb-3 mt-8 font-semibold">Single-model spec sheets</p>
        <div className="flex flex-wrap gap-2">
          {models.map((m) => (
            <a key={m.name} href={specSheet(m.name)} download className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2 text-sm font-medium hover:border-ink">
              <Download className="size-3.5" aria-hidden="true" />{m.name}
            </a>
          ))}
        </div>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
