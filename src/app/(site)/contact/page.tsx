import type { Metadata } from "next";
import { Suspense } from "react";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import ContactForm from "@/components/ContactForm";
import { PageHero } from "@/components/Blocks";
import { Reveal } from "@/components/Motion";
import { company, mapEmbed, mapLink } from "@/data/site";

export const metadata: Metadata = {
  title: "Contact",
  description: "Call +91-92666 63822 or send an enquiry for industrial water chillers and cooling systems. Factory in Greater Noida, office in New Delhi.",
};

export default function Contact() {
  const cards = [
    { icon: <Phone className="size-5" />, t: "Call us directly", body: <a className="font-semibold text-brand" href={`tel:${company.phoneTel}`}>{company.phoneDisplay}</a>, sub: "24 hours & emergencies" },
    { icon: <Mail className="size-5" />, t: "Send a message", body: <a className="font-semibold text-brand" href={`mailto:${company.email}`}>{company.email}</a> },
    { icon: <MapPin className="size-5" />, t: "Factory location", body: company.factory, link: { href: mapLink, label: "Open in Google Maps" } },
    { icon: <MapPin className="size-5" />, t: "Office location", body: company.office },
    { icon: <Clock className="size-5" />, t: "Working hours", body: company.hours },
  ];
  return (
    <>
      <PageHero crumb="Contact us" eyebrow="Get in touch" title="Tell us what you need to cool" intro="For inquiries, product details, or customized industrial cooling solutions, our team is ready to assist you with the right cooling system for your industrial and process requirements." />
      <section className="container-x section-y grid items-start gap-10 lg:grid-cols-[1.25fr_.75fr]">
        <Reveal>
          <Suspense fallback={<div className="h-[640px] rounded-3xl border border-line" />}>
            <ContactForm />
          </Suspense>
        </Reveal>
        <div className="grid gap-4">
          {cards.map((c, i) => (
            <Reveal key={c.t} delay={i * 0.05} className="flex gap-4 rounded-3xl bg-ice p-6">
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-white text-brand">{c.icon}</span>
              <div>
                <h2 className="font-display text-lg font-bold">{c.t}</h2>
                <div className="mt-1 text-steel">{c.body}</div>
                {c.sub && <p className="text-sm text-steel">{c.sub}</p>}
                {c.link && <a className="mt-2 inline-block font-semibold text-brand" href={c.link.href} target="_blank" rel="noopener">{c.link.label}</a>}
              </div>
            </Reveal>
          ))}
        </div>
      </section>
      <section className="container-x pb-[clamp(72px,9vw,128px)]">
        <Reveal className="overflow-hidden rounded-[32px] border border-line">
          <iframe title="Map of the Rajindra factory, Greater Noida" src={mapEmbed} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="block h-[clamp(320px,45vw,480px)] w-full border-0" />
        </Reveal>
      </section>
    </>
  );
}
