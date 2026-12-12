import type { MetadataRoute } from "next";
import { businesses } from "@/data/businesses";
import { listPublishedSlugs } from "@/lib/db";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://mahally.example";
  const routes = ["", "/demos/", "/pricing/", "/contact/"].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: "monthly" as const,
  }));
  const demoRoutes = businesses.map(({ slug }) => ({
    url: `${baseUrl}/business/${slug}/`,
    lastModified: new Date(),
    changeFrequency: "monthly" as const,
  }));
  let userRoutes: MetadataRoute.Sitemap = [];
  try {
    userRoutes = (await listPublishedSlugs()).map(({ slug, updatedAt }) => ({
      url: `${baseUrl}/business/${slug}/`,
      lastModified: new Date(updatedAt.replace(" ", "T") + "Z"),
      changeFrequency: "weekly" as const,
    }));
  } catch {
    // database unavailable at build time: skip user sites
  }
  return [...routes, ...demoRoutes, ...userRoutes];
}
