import Link from "next/link";
import { certificateDocs, company, registrations } from "@/data/site";
import type { Stamp } from "@/lib/stamps";

/* Pieces shared by the printed documents (GeM spec sheet, quotation). */

// A4 pages; colours print even when "Background graphics" is off in the print dialog.
export const PRINT_CSS =
  "@page{size:A4;margin:12mm 0}@media print{html,body{background:#fff}*{-webkit-print-color-adjust:exact;print-color-adjust:exact}}";

export function Signatory({ stamp, mm }: { stamp?: Stamp; mm: number }) {
  return (
    <div className="w-[64mm] shrink-0 text-center text-[8.5pt]">
      <div className="relative" style={{ height: stamp ? `${Math.max(14, mm - 1)}mm` : "16mm" }}>
        {stamp && (
          // eslint-disable-next-line @next/next/no-img-element -- a data URL kept in this browser
          <img src={stamp.src} alt="Company stamp" style={{ height: `${mm}mm`, maxWidth: "64mm" }}
            className="absolute bottom-[-1mm] left-1/2 -translate-x-1/2 object-contain mix-blend-multiply" />
        )}
      </div>
      <div className="border-t border-[#0a1a3f] pt-[1mm]">
        For {registrations.firmName}<br />
        <span className="text-[#4a5670]">{stamp ? "Authorised signatory" : "Authorised signatory (sign & stamp)"}</span>
      </div>
    </div>
  );
}

export function DocFooter() {
  const iso = certificateDocs.filter((c) => c.title.startsWith("ISO")).map((c) => c.title).join(" · ");
  return (
    <footer className="mt-[5mm] border-t border-[#d9e1ee] pt-[3mm] text-[7.5pt] leading-[1.6] text-[#4a5670]">
      <div><b className="text-[#0a1a3f]">{registrations.firmName}</b> · Manufacturer since 1997 · {iso} · CE · UKCA</div>
      <div>Works: {company.factory}</div>
      <div>Office: {company.office}</div>
      <div>GSTIN {registrations.gstin.map((g) => `${g.value} (${g.state})`).join(", ")} · Udyam {registrations.udyam} · GeM seller ID {registrations.gemSellerId}</div>
      <div>{company.phoneDisplay} · {company.email}</div>
    </footer>
  );
}

export const longDate = (d: string) => (d ? new Date(d + "T00:00").toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" }) : "");

// Switch between the company's document tools (both unlisted).
export function ToolNav({ here }: { here: "gem" | "quote" | "proposal" }) {
  const tab = (on: boolean) => `rounded-full px-3 py-1.5 text-xs font-semibold ${on ? "bg-ink text-white" : "border border-line bg-white text-ink hover:border-ink"}`;
  return (
    <nav aria-label="Document tools" className="mb-3 flex gap-2">
      <Link href="/quotation/" className={tab(here === "quote")} aria-current={here === "quote" ? "page" : undefined}>Quotation</Link>
      <Link href="/proposal/" className={tab(here === "proposal")} aria-current={here === "proposal" ? "page" : undefined}>Detailed quotation (Word)</Link>
      <Link href="/gem-spec/" className={tab(here === "gem")} aria-current={here === "gem" ? "page" : undefined}>GeM spec sheet</Link>
    </nav>
  );
}
