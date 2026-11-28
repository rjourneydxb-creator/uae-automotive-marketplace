import type { MetadataRoute } from "next";
import { allowIndexing } from "@/lib/flags";
import { site } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: allowIndexing
      ? {
          userAgent: "*",
          allow: "/",
          disallow: ["/admin/", "/dashboard/", "/dealer-dashboard/", "/login/", "/register/", "/api/", "/auth/"],
        }
      : // Previews, local builds and production before launch are never indexed.
        { userAgent: "*", disallow: "/" },
    sitemap: [`${site.url}/sitemap.xml`, `${site.url}/listings-sitemap/sitemap.xml`],
  };
}
