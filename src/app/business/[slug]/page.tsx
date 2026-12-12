import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BusinessSite } from "@/components/business/business-site";
import { getBusinessBySlug } from "@/data/businesses";
import { getCurrentUser } from "@/lib/session";
import { toBusinessConfig } from "@/lib/site-data";
import { loadSiteBySlug } from "@/lib/sites";

export const dynamic = "force-dynamic";

interface BusinessPageProps {
  params: Promise<{ slug: string }>;
}

async function resolve(slug: string) {
  const demo = getBusinessBySlug(slug);
  if (demo) return { business: demo, isDemo: true, preview: false };

  const site = await loadSiteBySlug(slug.toLowerCase());
  if (!site) return null;
  if (!site.published) {
    const user = await getCurrentUser();
    if (user?.id !== site.userId) return null;
  }
  return { business: toBusinessConfig(site.data, site.slug, site.userId), isDemo: false, preview: !site.published };
}

export async function generateMetadata({ params }: BusinessPageProps): Promise<Metadata> {
  const { slug } = await params;
  const found = await resolve(slug);
  if (!found) return {};
  const { business, isDemo, preview } = found;
  return {
    title: { absolute: `${business.name} | ${business.category}` },
    description: isDemo ? `${business.description} نموذج توضيحي من محلّي.` : business.description,
    robots: preview ? { index: false } : undefined,
    openGraph: { title: business.name, description: business.description, images: [business.coverImage] },
  };
}

export default async function BusinessPage({ params }: BusinessPageProps) {
  const { slug } = await params;
  const found = await resolve(slug);
  if (!found) notFound();
  return <BusinessSite business={found.business} isDemo={found.isDemo} preview={found.preview} />;
}
