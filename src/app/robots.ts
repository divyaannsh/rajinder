import type { MetadataRoute } from "next";
import { company } from "@/data/site";

// /robots.txt. The unlisted quotation and GeM spec tools are kept out of search by their own
// noindex tags, not named here (robots.txt is public and would advertise them).
export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${company.website}/sitemap.xml`,
  };
}
