import Image from "next/image";
import Link from "next/link";
import { Clock, Mail, MapPin } from "lucide-react";
import { company, products, registrations } from "@/data/site";

export default function Footer() {
  const col = "mb-5 text-[12px] font-semibold uppercase tracking-[.16em] text-sky";
  const link = "text-white/75 transition hover:text-white";
  return (
    <footer className="relative isolate overflow-hidden bg-ink text-white">
      <div className="grid-lines absolute inset-0 -z-10 opacity-50" />
      <div className="container-x grid gap-12 py-20 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.4fr]">
        <div>
          {/* Same colour logo as the header, on a white plate so it reads on the navy footer. */}
          <span className="keep-white inline-block rounded-xl bg-white px-4 py-3">
            <Image src="/images/logo.png" alt="Rajindra Air Conditioner" width={184} height={45} className="h-auto w-[184px]" />
          </span>
          <p className="mt-6 max-w-sm leading-relaxed text-white/65">
            Trusted manufacturer and supplier of high-performance industrial water chillers and advanced cooling solutions:
            energy-efficient, durable and precision-engineered for industrial and process cooling.
          </p>
        </div>
        <div>
          <h2 className={col}>Company</h2>
          <ul className="grid gap-3">
            <li><Link className={link} href="/about/">About us</Link></li>
            <li><Link className={link} href="/installations/">Installations</Link></li>
            <li><Link className={link} href="/services/">Services</Link></li>
            <li><Link className={link} href="/government/">Government &amp; PSU buyers</Link></li>
            <li><Link className={link} href="/contact/">Contact</Link></li>
          </ul>
        </div>
        <div>
          <h2 className={col}>Products</h2>
          <ul className="grid gap-3">
            {products.map((p) => (
              <li key={p.slug}><Link className={link} href={`/products/${p.slug}/`}>{p.name}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className={col}>24 hours &amp; emergencies</h2>
          <a href={`tel:${company.phoneTel}`} className="font-display text-2xl font-bold hover:text-sky">{company.phoneDisplay}</a>
          <ul className="mt-6 grid gap-4 text-sm text-white/70">
            <li className="flex gap-3"><MapPin className="mt-0.5 size-4 shrink-0 text-sky" aria-hidden="true" /><span><b className="text-white">Factory:</b> {company.factory}</span></li>
            <li className="flex gap-3"><MapPin className="mt-0.5 size-4 shrink-0 text-sky" aria-hidden="true" /><span><b className="text-white">Office:</b> {company.office}</span></li>
            <li className="flex gap-3"><Mail className="mt-0.5 size-4 shrink-0 text-sky" aria-hidden="true" /><a className="hover:text-white" href={`mailto:${company.email}`}>{company.email}</a></li>
            <li className="flex gap-3"><Clock className="mt-0.5 size-4 shrink-0 text-sky" aria-hidden="true" />{company.hours}</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-x flex flex-wrap items-center justify-between gap-3 py-6 text-sm text-white/50">
          <span>{company.founded}. All rights reserved.</span>
          <span>
            GSTIN {registrations.gstin.map((g) => `${g.value} (${g.state})`).join(" · ")} · Udyam {registrations.udyam} · GeM seller ID {registrations.gemSellerId}
          </span>
          <span>Last updated: {company.lastUpdated}</span>
        </div>
      </div>
    </footer>
  );
}
