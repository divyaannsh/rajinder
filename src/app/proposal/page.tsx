import type { Metadata } from "next";
import ProposalTool from "@/components/ProposalTool";

// Unlisted: for the company's own use. Not linked from the site and not indexed.
export const metadata: Metadata = { title: "Detailed quotation (Word)", robots: { index: false, follow: false } };

export default function ProposalPage() {
  return <ProposalTool />;
}
