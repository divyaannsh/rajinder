import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Sora } from "next/font/google";
import "./globals.css";
import { company } from "@/data/site";

const sora = Sora({ subsets: ["latin"], variable: "--font-sora", weight: ["400", "600", "700", "800"] });
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta" });

export const metadata: Metadata = {
  metadataBase: new URL("https://www.rajindrachiller.co.in"),
  title: {
    default: "Rajindra Air Conditioner | Industrial Water Chiller Manufacturer, Greater Noida",
    template: "%s | Rajindra Air Conditioner",
  },
  description:
    "Manufacturer and supplier of new industrial water chillers, inverter and air-cooled chillers and industrial air conditioning systems. CE, UKCA & ISO certified MSME, Greater Noida.",
  openGraph: { siteName: company.name, locale: "en_IN", type: "website", images: ["/images/chiller-hero.webp"] },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-IN" className={`${sora.variable} ${jakarta.variable}`}>
      <body>{children}</body>
    </html>
  );
}
