import type { MetadataRoute } from "next";
import { company, products } from "@/data/site";

// /sitemap.xml for search engines. The quotation and GeM spec tools are unlisted and left out.
export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["/", "/about/", "/products/", ...products.map((p) => `/products/${p.slug}/`), "/installations/", "/services/", "/government/", "/contact/"];
  return pages.map((path) => ({ url: company.website + path, lastModified: new Date(), priority: path === "/" ? 1 : 0.7 }));
}
