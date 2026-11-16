import type { Metadata } from "next";
import { Manrope } from "next/font/google";
import "./globals.css";
import { company } from "@/data/site";

// Manrope: the original Rajindra site's typeface.
const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope", weight: ["400", "500", "600", "700", "800"] });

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
    <html lang="en-IN" className={manrope.variable}>
      <body>{children}</body>
    </html>
  );
}
