import "server-only";
import { getSiteBySlug, getSiteByUser } from "@/lib/db";
import type { SiteData } from "@/lib/site-data";

export interface LoadedSite {
  userId: number;
  slug: string;
  data: SiteData;
  published: boolean;
  updatedAt: string;
}

function parse(row: { userId: number; slug: string; data: string; published: number; updatedAt: string } | undefined): LoadedSite | null {
  if (!row) return null;
  try {
    return { userId: row.userId, slug: row.slug, data: JSON.parse(row.data) as SiteData, published: row.published === 1, updatedAt: row.updatedAt };
  } catch {
    return null;
  }
}

export const loadSiteForUser = async (userId: number) => parse(await getSiteByUser(userId));
export const loadSiteBySlug = async (slug: string) => parse(await getSiteBySlug(slug));
