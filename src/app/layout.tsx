import type { Metadata } from "next";
import { Manrope } from "next/font/google";
import "./globals.css";
import { company } from "@/data/site";

// Manrope: the original Rajindra site's typeface.
const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope", weight: ["400", "500", "600", "700", "800"] });

export const metadata: Metadata = {
  metadataBase: new URL(company.website),
  title: {
    default: "Rajindra Air Conditioner | Industrial Water Chiller Manufacturer, Greater Noida",
    template: "%s | Rajindra Air Conditioner",
  },
  description:
    "Manufacturer and supplier of new industrial water chillers, inverter and air-cooled chillers and industrial air conditioning systems. CE, UKCA & ISO certified MSME, Greater Noida.",
  // Link previews (WhatsApp, LinkedIn, X): a 1200 x 630 JPEG, the size and format they all show.
  openGraph: { siteName: company.name, locale: "en_IN", type: "website", images: [{ url: "/images/og.jpg", width: 1200, height: 630, alt: company.name }] },
  twitter: { card: "summary_large_image", images: ["/images/og.jpg"] },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-IN" className={manrope.variable}>
      <body>{children}</body>
    </html>
  );
}
