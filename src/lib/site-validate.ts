import "server-only";
import { normalizeWhatsAppNumber, toLatinDigits } from "@/lib/whatsapp";
import { newId, RESERVED_SLUGS, SLUG_PATTERN, THEMES, type SiteData } from "@/lib/site-data";

export type SiteErrors = Record<string, string>;

const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const isHttpUrl = (v: string) => {
  try {
    const url = new URL(v);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
};
const isImage = (v: string) =>
  isHttpUrl(v) || /^\/images\/[\w./-]+$/.test(v) || /^\/api\/media\/[0-9a-f-]{36}\.(jpg|png|webp)$/.test(v);

export function validateSite(raw: unknown, slugRaw: unknown): { data: SiteData; slug: string; errors: SiteErrors } {
  const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const errors: SiteErrors = {};

  const slug = str(slugRaw, 40).toLowerCase();
  if (!SLUG_PATTERN.test(slug)) errors.slug = "الرابط لازم يكون 3–40 حرف إنجليزي صغير أو أرقام أو شرطة (-).";
  else if (RESERVED_SLUGS.has(slug)) errors.slug = "الرابط ده محجوز، اختار غيره.";

  const data: SiteData = {
    name: str(r.name, 60),
    category: str(r.category, 40),
    description: str(r.description, 160),
    about: str(r.about, 1200),
    experience: str(r.experience, 80),
    coverImage: str(r.coverImage, 500),
    logo: str(r.logo, 500),
    themeId: THEMES.some((t) => t.id === r.themeId) ? (r.themeId as string) : "emerald",
    whatsapp: str(r.whatsapp, 20),
    phone: str(r.phone, 20),
    address: str(r.address, 200),
    mapsUrl: str(r.mapsUrl, 500),
    workingHours: str(r.workingHours, 400),
    facebook: str(r.facebook, 300),
    instagram: str(r.instagram, 300),
    gallery: str(r.gallery, 4000),
    products: (Array.isArray(r.products) ? r.products : []).slice(0, 24).map((p: Record<string, unknown>) => ({
      id: str(p?.id, 20) || newId(),
      name: str(p?.name, 60),
      description: str(p?.description, 200),
      price: str(p?.price, 30),
      image: str(p?.image, 500),
      badge: str(p?.badge, 20),
    })),
    services: (Array.isArray(r.services) ? r.services : []).slice(0, 24).map((s: Record<string, unknown>) => ({
      id: str(s?.id, 20) || newId(),
      name: str(s?.name, 60),
      description: str(s?.description, 240),
      price: str(s?.price, 30),
    })),
  };

  if (data.name.length < 2) errors.name = "اكتب اسم النشاط.";
  if (data.whatsapp) {
    const n = normalizeWhatsAppNumber(data.whatsapp);
    if (!n) errors.whatsapp = "الرقم مش صحيح. اكتبه زي ما هو على موبايلك، مثلاً 01012345678.";
    else data.whatsapp = n;
  }
  data.phone = toLatinDigits(data.phone);
  if (data.phone && !/^\+?[\d\s-]{6,20}$/.test(data.phone)) errors.phone = "رقم التليفون غير صحيح.";
  if (data.coverImage && !isImage(data.coverImage)) errors.coverImage = "الصورة مش صالحة، ارفعها تاني.";
  if (data.logo && !isImage(data.logo)) errors.logo = "رابط اللوجو لازم يبدأ بـ https://";
  for (const key of ["mapsUrl", "facebook", "instagram"] as const) {
    if (data[key] && !isHttpUrl(data[key])) errors[key] = "الرابط لازم يبدأ بـ https://";
  }
  const badGallery = data.gallery.split("\n").map((l) => l.trim()).filter(Boolean).some((l) => !isImage(l));
  if (badGallery) errors.gallery = "كل سطر لازم يكون رابط صورة يبدأ بـ https://";
  data.products.forEach((p, i) => {
    if (!p.name) errors[`products.${i}.name`] = "اسم المنتج مطلوب.";
    if (p.image && !isImage(p.image)) errors[`products.${i}.image`] = "الصورة مش صالحة، ارفعها تاني.";
  });
  data.services.forEach((s, i) => {
    if (!s.name) errors[`services.${i}.name`] = "اسم الخدمة مطلوب.";
  });

  return { data, slug, errors };
}
