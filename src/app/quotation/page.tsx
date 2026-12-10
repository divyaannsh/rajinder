import type { Metadata } from "next";
import QuotationTool from "@/components/QuotationTool";

// Unlisted: for the company's own use. Not linked from the site and not indexed.
export const metadata: Metadata = { title: "Quotation maker", robots: { index: false, follow: false } };

export default function QuotationPage() {
  return <QuotationTool />;
}
