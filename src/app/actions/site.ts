"use server";

import { revalidatePath } from "next/cache";
import { getSiteBySlug, setSitePublished, upsertSite } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { siteCompleteness, type SiteData } from "@/lib/site-data";
import { validateSite, type SiteErrors } from "@/lib/site-validate";
import { loadSiteForUser } from "@/lib/sites";

export interface SaveSiteResult {
  ok: boolean;
  message: string;
  errors?: SiteErrors;
  data?: SiteData;
  slug?: string;
  published?: boolean;
}

export async function saveSite(payload: { data: unknown; slug: unknown; publish?: boolean }): Promise<SaveSiteResult> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, message: "انتهت جلستك. سجّل دخولك تاني." };

  const { data, slug, errors } = validateSite(payload.data, payload.slug);
  const taken = !errors.slug ? await getSiteBySlug(slug) : undefined;
  if (taken && taken.userId !== user.id) errors.slug = "الرابط ده مستخدم لنشاط تاني، جرّب غيره.";

  if (Object.keys(errors).length) {
    return { ok: false, message: "فيه بيانات محتاجة تتعدل قبل الحفظ.", errors };
  }

  const current = await loadSiteForUser(user.id);
  let published = payload.publish ?? current?.published ?? false;
  if (published && !siteCompleteness(data).ready) {
    const missing: SiteErrors = {};
    if (!data.name) missing.name = "مطلوب للنشر.";
    if (!data.description) missing.description = "مطلوب للنشر.";
    if (!data.whatsapp) missing.whatsapp = "مطلوب للنشر — العملاء هيتواصلوا عليه.";
    return { ok: false, message: "عشان تنشر لازم تكتب اسم النشاط والوصف ورقم واتساب.", errors: missing };
  }
  if (payload.publish === false) published = false;

  await upsertSite(user.id, slug, JSON.stringify(data), published);
  if (current && current.slug !== slug) revalidatePath(`/business/${current.slug}/`);
  revalidatePath(`/business/${slug}/`);
  revalidatePath("/dashboard", "layout");

  return {
    ok: true,
    message: payload.publish === true ? "تم نشر موقعك 🎉" : payload.publish === false ? "تم إيقاف نشر الموقع." : "تم حفظ التعديلات.",
    data,
    slug,
    published,
  };
}

export async function unpublishSite(): Promise<void> {
  const user = await getCurrentUser();
  if (!user) return;
  await setSitePublished(user.id, false);
  revalidatePath("/dashboard", "layout");
}
