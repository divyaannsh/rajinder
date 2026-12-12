import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Download, FileText } from "lucide-react";
import { CtaBand, PageHero, SectionHeading } from "@/components/Blocks";
import GovClients from "@/components/GovClients";
import { Reveal } from "@/components/Motion";
import { certificateDocs, downloads, procurement, products, registrations } from "@/data/site";

export const metadata: Metadata = {
  title: "Government & PSU buyers",
  description: "Vendor registration details, certificates, product table and supply process for government departments, PSUs and institutional buyers.",
};

const supply = ["Requirement & specification", "Technical offer & quotation", "Custom design & engineering", "In-house manufacturing", "Quality testing", "Delivery & installation", "Warranty & after-sales support"];

export default function Government() {
  return (
    <>
      <PageHero crumb="Government & PSU buyers" eyebrow="Vendor registration · Tenders · RFQs" title="For government departments, PSUs & institutions" intro="Registration details, certificates and product information for vendor registration, tenders and purchase orders." />

      <section className="bg-ink section-y text-white">
        <div className="container-x">
          <SectionHeading light eyebrow="Organisations we have supplied to" title="Government, defence & research" intro="Rajindra chillers and cooling systems are in service with these organisations." />
          <GovClients dark />
        </div>
      </section>

      <section className="container-x section-y grid items-start gap-12 lg:grid-cols-[1.25fr_.75fr]">
        <Reveal>
          <h2 className="text-3xl font-extrabold">Vendor details</h2>
          <p className="mt-2 text-steel">As printed on our Udyam, GST, GeM and ISO registrations.</p>
          <div className="mt-6 overflow-hidden rounded-3xl border border-line">
            <table className="w-full text-left text-[15px]">
              <caption className="sr-only">Vendor and registration details</caption>
              <tbody className="divide-y divide-line">
                {procurement.map((r) => (
                  <tr key={r.label} className="align-top">
                    <th scope="row" className="w-[38%] bg-ice px-5 py-4 font-semibold">{r.label}</th>
                    <td className="px-5 py-4">{r.fillIn ? <span className="fill-in">{r.value}</span> : r.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Reveal>
        <Reveal delay={0.1} className="rounded-3xl bg-navy p-8 text-white">
          <h2 className="text-2xl font-extrabold">Supply process</h2>
          <ol className="mt-6 grid gap-0">
            {supply.map((s, i) => (
              <li key={s} className="flex items-center gap-4 border-b border-white/10 py-3.5 last:border-0">
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-white font-display text-sm font-bold text-navy">{i + 1}</span>{s}
              </li>
            ))}
          </ol>
          <Link href="/contact/?type=tender" className="mt-6 flex items-center justify-center gap-2 rounded-full bg-white px-6 py-3.5 font-semibold text-navy">Send a tender enquiry <ArrowRight className="size-4" aria-hidden="true" /></Link>
        </Reveal>
      </section>

      <section className="bg-ice section-y">
        <div className="container-x">
          <SectionHeading eyebrow="Downloads" title="Certificates & documents" intro="Documents commonly asked for in vendor registration and tenders. Click a certificate to open the PDF." />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {certificateDocs.map((c, i) => (
              <Reveal key={c.file} delay={i * 0.05} className="flex flex-col overflow-hidden rounded-3xl border border-line bg-white">
                <a href={c.file} target="_blank" rel="noopener" className="keep-white group block aspect-[4/5] overflow-hidden border-b border-line bg-white" aria-label={`Open ${c.title} certificate (PDF)`}>
                  <Image src={c.image} alt={`${c.title} certificate of ${registrations.firmName}`} width={640} height={905} sizes="(min-width: 1024px) 290px, (min-width: 640px) 50vw, 100vw" className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-[1.03]" />
                </a>
                <div className="flex flex-1 flex-col p-5">
                  <h3 className="font-display text-lg font-bold">{c.title}</h3>
                  <p className="text-sm text-steel">{c.subtitle}</p>
                  <p className="mt-3 font-mono text-[13px] font-semibold">{c.number}</p>
                  <p className="text-sm text-steel">{c.meta}</p>
                  <a href={c.file} download className="mt-4 inline-flex items-center gap-2 self-start rounded-full border border-line px-4 py-2 text-sm font-semibold transition hover:border-brand hover:text-brand">
                    <Download className="size-4" aria-hidden="true" />Download PDF
                  </a>
                </div>
              </Reveal>
            ))}
          </div>
          <p className="mt-6 text-sm text-steel">
            ISO certificates issued by {registrations.isoBody}. Verify at{" "}
            <a className="font-semibold text-brand underline" href={registrations.isoVerify} target="_blank" rel="noopener">{registrations.isoVerify.replace("https://", "")}</a>.
          </p>
          <div className="mt-10 grid gap-4 sm:grid-cols-3">
            {downloads.map((d, i) => (
              <Reveal key={d.file} delay={i * 0.05}>
                <a href={d.file} download className="group flex items-center justify-between gap-4 rounded-2xl bg-white p-5 transition hover:shadow-md">
                  <span className="flex items-center gap-3">
                    <FileText className="size-6 shrink-0 text-red-600" aria-hidden="true" />
                    <span><span className="block font-semibold">{d.title}</span><span className="text-sm text-steel">{d.note}</span></span>
                  </span>
                  <span className="grid size-9 shrink-0 place-items-center rounded-full border border-line text-steel transition group-hover:border-brand group-hover:text-brand"><Download className="size-4" aria-hidden="true" /></span>
                </a>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="container-x section-y">
        <SectionHeading eyebrow="Products & capabilities" title="Product table" intro="Capacity is designed to each requirement. Share the application and required cooling capacity for a technical offer." />
        <Reveal className="overflow-x-auto rounded-3xl border border-line">
          <table className="w-full min-w-[640px] text-left text-[15px]">
            <thead className="bg-navy text-white">
              <tr><th scope="col" className="px-5 py-4">Product</th><th scope="col" className="px-5 py-4">Application</th><th scope="col" className="px-5 py-4">Type</th><th scope="col" className="px-5 py-4">Capacity</th></tr>
            </thead>
            <tbody className="divide-y divide-line">
              {products.map((p) => (
                <tr key={p.slug}>
                  <th scope="row" className="px-5 py-4 font-semibold"><Link className="text-brand hover:underline" href={`/products/${p.slug}/`}>{p.name}</Link></th>
                  <td className="px-5 py-4">{p.application}</td><td className="px-5 py-4">{p.type}</td><td className="px-5 py-4">As per requirement</td>
                </tr>
              ))}
              <tr><th scope="row" className="px-5 py-4 font-semibold">Portable process cooling chillers</th><td className="px-5 py-4">Plastic &amp; CNC machines, printing units</td><td className="px-5 py-4">Portable, on caster wheels</td><td className="px-5 py-4">As per requirement</td></tr>
              <tr><th scope="row" className="px-5 py-4 font-semibold">Industrial air conditioning systems</th><td className="px-5 py-4">Factories, warehouses, production halls</td><td className="px-5 py-4">Heavy-duty AC</td><td className="px-5 py-4">As per requirement</td></tr>
            </tbody>
          </table>
        </Reveal>
      </section>
      <CtaBand />
    </>
  );
}
