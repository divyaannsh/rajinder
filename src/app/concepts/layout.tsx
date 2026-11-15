import type { Metadata } from "next";
import { Bricolage_Grotesque, Inter_Tight, JetBrains_Mono, Source_Serif_4, Space_Grotesk } from "next/font/google";

// Fonts used only by the design concepts, so the live site does not load them.
const space = Space_Grotesk({ subsets: ["latin"], variable: "--font-space" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono-c" });
const bricolage = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-bricolage" });
const interTight = Inter_Tight({ subsets: ["latin"], variable: "--font-intertight" });
const sourceSerif = Source_Serif_4({ subsets: ["latin"], variable: "--font-sourceserif" });

export const metadata: Metadata = {
  title: "Design concepts",
  robots: { index: false, follow: false },
};

export default function ConceptsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`concept ${space.variable} ${mono.variable} ${bricolage.variable} ${interTight.variable} ${sourceSerif.variable}`}>
      {children}
    </div>
  );
}
