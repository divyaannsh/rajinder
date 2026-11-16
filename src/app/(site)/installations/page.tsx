import type { Metadata } from "next";
import { CtaBand, PageHero, SectionHeading } from "@/components/Blocks";
import { Reveal } from "@/components/Motion";
import InstallMap from "@/components/precision/InstallMap";
import ReferenceExplorer from "@/components/precision/ReferenceExplorer";
import ClientLogos from "@/components/precision/ClientLogos";
import { heritage, installs } from "@/data/site";

export const metadata: Metadata = {
  title: "Installations & clients",
  description: "Rajindra water chillers in service at IITs, national laboratories, PSU steel plants and pharma R&D across India.",
};

export default function Installations() {
  return (
    <>
      <PageHero
        crumb="Installations"
        eyebrow="Reference installations"
        title="Where our chillers are running"
        intro={`${installs.length} installations from our reference list, by organisation and the instrument each chiller cools. Contact details for references are shared on request.`}
        image="/images/hero-plant.webp"
      />
      <section className="bg-ice section-y">
        <div className="container-x">
          <SectionHeading eyebrow="Across India" title="Cities we have installed in" />
          <Reveal><InstallMap /></Reveal>
        </div>
      </section>
      <section className="container-x section-y">
        <SectionHeading eyebrow="Reference list" title="Every installation, by sector" intro="Filter by IITs and universities, national laboratories, PSU energy and steel, pharma R&D and industry." />
        <Reveal><ReferenceExplorer /></Reveal>
      </section>
      <section className="border-t border-line bg-white section-y">
        <div className="container-x">
          <SectionHeading eyebrow="Our valuable clients" title="Research, government and industry" intro={`${heritage.clients} clients across India and overseas.`} />
          <ClientLogos />
        </div>
      </section>
      <CtaBand />
    </>
  );
}
