import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CtaBand, PageHero } from "@/components/Blocks";
import { Reveal } from "@/components/Motion";
import { Tilt } from "@/components/Fx";
import { products } from "@/data/site";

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
                <Tilt max={8} className="w-full"><Image src={p.image} alt={p.name} width={640} height={560} className="h-[320px] w-full object-contain" /></Tilt>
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
      <CtaBand />
    </>
  );
}
