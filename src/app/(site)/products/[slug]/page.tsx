import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Check, MessageCircle } from "lucide-react";
import { CtaBand } from "@/components/Blocks";
import { Reveal } from "@/components/Motion";
import { Tilt } from "@/components/Fx";
import { company, products } from "@/data/site";

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = products.find((x) => x.slug === slug);
  return p ? { title: p.name, description: p.short, openGraph: { images: [p.image] } } : {};
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = products.find((x) => x.slug === slug);
  if (!p) notFound();
  const others = products.filter((x) => x.slug !== p.slug);

  return (
    <>
      <section className="bg-ice">
        <div className="container-x grid items-center gap-12 py-[clamp(48px,7vw,96px)] lg:grid-cols-2">
          <Reveal>
            <nav aria-label="Breadcrumb" className="mb-6 text-sm text-steel">
              <Link href="/" className="text-ink hover:text-brand">Home</Link> <span className="mx-2">/</span>
              <Link href="/products/" className="text-ink hover:text-brand">Products</Link> <span className="mx-2">/</span> {p.name}
            </nav>
            <p className="text-[12px] font-semibold uppercase tracking-[.16em] text-brand">{p.type}</p>
            <h1 className="mt-3 text-[clamp(2.4rem,5vw,4rem)] font-extrabold leading-[1.04]">{p.name}</h1>
            <p className="mt-6 text-lg leading-relaxed text-steel">{p.short}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={`/contact/?type=quote&product=${p.slug}`} className="inline-flex items-center gap-2 rounded-full bg-brand px-7 py-4 font-semibold text-white hover:bg-brand-600">Ask for a price <ArrowRight className="size-4" aria-hidden="true" /></Link>
              <a href={company.whatsapp} target="_blank" rel="noopener" className="inline-flex items-center gap-2 rounded-full border border-ink/15 bg-white px-7 py-4 font-semibold hover:border-ink"><MessageCircle className="size-4" aria-hidden="true" />WhatsApp</a>
            </div>
          </Reveal>
          <Reveal delay={0.1} className="keep-white rounded-[32px] bg-white p-8 shadow-[0_50px_100px_-60px_rgba(31,79,216,.7)]">
            <Tilt max={8}><Image src={p.image} alt={p.name} width={720} height={620} priority sizes="(min-width: 1024px) 500px, 90vw" className="h-[360px] w-full object-contain md:h-[440px]" /></Tilt>
          </Reveal>
        </div>
      </section>

      <section className="container-x section-y grid gap-14 lg:grid-cols-[1.3fr_.7fr]">
        <Reveal>
          <h2 className="text-3xl font-extrabold">Overview</h2>
          {p.description.map((d) => <p key={d} className="mt-4 text-lg leading-relaxed text-steel">{d}</p>)}
          <h2 className="mt-12 text-3xl font-extrabold">Suited for</h2>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2">
            {p.uses.map((u) => (
              <li key={u} className="flex items-center gap-3 rounded-2xl border border-line p-4"><span className="grid size-7 place-items-center rounded-full bg-brand/10 text-brand"><Check className="size-4" aria-hidden="true" /></span>{u}</li>
            ))}
          </ul>
        </Reveal>
        <Reveal delay={0.1}>
          <div className="sticky top-28 rounded-3xl border border-line bg-white">
            <h2 className="border-b border-line px-6 py-4 font-display text-lg font-bold">At a glance</h2>
            <dl className="divide-y divide-line text-[15px]">
              {[["Type", p.type], ["Application", p.application], ["Capacity", "As per requirement"], ["Manufactured at", "Greater Noida, U.P."], ["Warranty", "Manufacturer warranty"]].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 px-6 py-3.5"><dt className="text-steel">{k}</dt><dd className="text-right font-semibold">{v}</dd></div>
              ))}
            </dl>
            <div className="p-6"><Link href={`/contact/?type=quote&product=${p.slug}`} className="block rounded-full bg-ink px-6 py-3.5 text-center font-semibold text-white hover:bg-navy">Request a quotation</Link></div>
          </div>
        </Reveal>
      </section>

      {p.photos?.length ? (
        <section className="container-x pb-[clamp(56px,7vw,96px)]">
          <h2 className="mb-8 text-3xl font-extrabold">Photos</h2>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
            {[p.image, ...p.photos].map((src, i) => (
              <Reveal key={src} delay={i * 0.05}>
                <a href={src} target="_blank" rel="noopener" aria-label={`${p.name}, photo ${i + 1} (full size)`} className="keep-white group block aspect-[4/5] overflow-hidden rounded-2xl border border-line bg-white">
                  <Image src={src} alt={`${p.name}, photo ${i + 1}`} width={600} height={750} sizes="(min-width: 1240px) 380px, (min-width: 768px) 31vw, 46vw" className="h-full w-full object-contain p-3 transition duration-500 group-hover:scale-[1.04]" />
                </a>
              </Reveal>
            ))}
          </div>
        </section>
      ) : null}

      <section className="container-x pb-[clamp(72px,9vw,128px)]">
        <h2 className="mb-8 text-3xl font-extrabold">Other products</h2>
        <div className="grid gap-6 md:grid-cols-2">
          {others.map((o) => (
            <Link key={o.slug} href={`/products/${o.slug}/`} className="group flex items-center gap-6 rounded-3xl border border-line p-5 transition hover:border-brand">
              <span className="keep-white grid size-28 shrink-0 place-items-center rounded-2xl bg-ice"><Image src={o.image} alt="" width={112} height={112} className="size-24 object-contain" /></span>
              <span><b className="block font-display text-xl group-hover:text-brand">{o.name}</b><span className="text-steel">{o.short}</span></span>
            </Link>
          ))}
        </div>
      </section>
      <CtaBand />
    </>
  );
}
