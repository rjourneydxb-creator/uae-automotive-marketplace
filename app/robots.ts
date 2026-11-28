import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  const isProduction = process.env.VERCEL_ENV === "production";
  return {
    rules: isProduction
      ? {
          userAgent: "*",
          allow: "/",
          disallow: ["/admin/", "/dashboard/", "/dealer-dashboard/", "/login/", "/register/", "/api/", "/auth/"],
        }
      : // Preview and local deployments are never indexed.
        { userAgent: "*", disallow: "/" },
    sitemap: `${site.url}/sitemap.xml`,
  };
}
