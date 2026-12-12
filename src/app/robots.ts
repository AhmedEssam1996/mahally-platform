import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://mahally.example";
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/dashboard/", "/login/", "/signup/"] },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
