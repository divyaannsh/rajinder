import type { Metadata } from "next";
import GemSpecTool from "@/components/GemSpecTool";

// For the company's own use when filing GeM bids: not linked from the site and kept out of search results.
export const metadata: Metadata = {
  title: "GeM spec sheet maker",
  robots: { index: false, follow: false },
};

export default function GemSpecPage() {
  return <GemSpecTool />;
}
