import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SiteEditor } from "@/components/dashboard/site-editor";
import { getCurrentUser } from "@/lib/session";
import { emptySite, suggestSlug } from "@/lib/site-data";
import { loadSiteForUser } from "@/lib/sites";

export const metadata: Metadata = { title: "موقعي", robots: { index: false } };

export default async function SiteEditorPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login/?next=/dashboard/site/");
  const site = await loadSiteForUser(user.id);

  return (
    <SiteEditor
      initial={site?.data ?? emptySite(user.businessName)}
      initialSlug={site?.slug ?? suggestSlug(user.email, user.id)}
      initialPublished={site?.published ?? false}
      exists={Boolean(site)}
    />
  );
}
