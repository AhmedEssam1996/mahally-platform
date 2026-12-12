// Shared (client + server) model for a business site built in the dashboard.
import type { BusinessConfig } from "@/types/business";

export interface SiteProduct {
  id: string;
  name: string;
  description: string;
  price: string; // kept as text in the editor; parsed on render
  image: string;
  badge: string;
}

export interface SiteService {
  id: string;
  name: string;
  description: string;
  price: string;
}

export interface SiteData {
  name: string;
  category: string;
  description: string;
  about: string;
  experience: string;
  coverImage: string;
  logo: string;
  themeId: string;
  whatsapp: string;
  phone: string;
  address: string;
  mapsUrl: string;
  workingHours: string; // one per line
  facebook: string;
  instagram: string;
  products: SiteProduct[];
  services: SiteService[];
  gallery: string; // one URL per line
}

export const THEMES = [
  { id: "emerald", name: "زمردي", primary: "#246b50", accent: "#e8f3ec" },
  { id: "coffee", name: "قهوة", primary: "#6f423b", accent: "#f3e7df" },
  { id: "ocean", name: "محيط", primary: "#1f5f8b", accent: "#e4eff7" },
  { id: "plum", name: "برقوقي", primary: "#6b3a78", accent: "#f2e8f5" },
  { id: "sunset", name: "غروب", primary: "#b4532a", accent: "#fbebe2" },
  { id: "slate", name: "رمادي", primary: "#334155", accent: "#e8edf3" },
  { id: "rose", name: "وردي", primary: "#b0305a", accent: "#fbe7ee" },
  { id: "gold", name: "ذهبي", primary: "#8a6a12", accent: "#f7f0d9" },
] as const;

const u = (id: string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1800&q=80`;
export const COVER_PRESETS = [
  { label: "ملابس", url: u("photo-1483985988355-763728e1935b") },
  { label: "أثاث", url: u("photo-1555041469-a586c61ea9bc") },
  { label: "كافيه", url: u("photo-1554118811-1e0d58224f24") },
  { label: "مطعم", url: u("photo-1517248135467-4c7edcad34c4") },
  { label: "صيانة", url: u("photo-1581092160562-40aa08e78837") },
  { label: "تجميل", url: u("photo-1560066984-138dadb4c035") },
  { label: "بقالة", url: u("photo-1542838132-92c53300491e") },
  { label: "حلويات", url: u("photo-1558961363-fa8fdf82db35") },
];

export const RESERVED_SLUGS = new Set([
  "clothing-store", "furniture-store", "maintenance-center",
  "admin", "api", "dashboard", "login", "signup", "mahally", "demo", "demos", "pricing", "contact",
]);

export const SLUG_PATTERN = /^[a-z0-9](?:[a-z0-9-]{1,38}[a-z0-9])$/;

export function suggestSlug(email: string, id: number): string {
  const base = email.split("@")[0].toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 30);
  return base.length >= 3 ? base : `shop-${id}`;
}

export function newId() {
  return Math.random().toString(36).slice(2, 10);
}

export function emptySite(businessName: string): SiteData {
  return {
    name: businessName || "",
    category: "",
    description: "",
    about: "",
    experience: "",
    coverImage: COVER_PRESETS[0].url,
    logo: "",
    themeId: "emerald",
    whatsapp: "",
    phone: "",
    address: "",
    mapsUrl: "",
    workingHours: "",
    facebook: "",
    instagram: "",
    products: [],
    services: [],
    gallery: "",
  };
}

export function themeOf(id: string) {
  return THEMES.find((t) => t.id === id) ?? THEMES[0];
}

const lines = (v: string) => v.split("\n").map((l) => l.trim()).filter(Boolean);
const priceNumber = (raw: string): number | undefined => {
  // "٣٥٠" / "350" / "1,200" / "350 ج" -> number; anything wordy stays a label
  const v = raw
    .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[٬,]/g, "")
    .replace(/\s*(ج\.?م\.?|جنيه|ج|EGP|LE)\s*$/i, "")
    .trim();
  const n = Number(v);
  return /^\d+(\.\d+)?$/.test(v) && n > 0 ? n : undefined;
};

/** Completeness used by the dashboard checklist. */
export function siteCompleteness(site: SiteData | null) {
  const checks = [
    { label: "اسم النشاط", ok: Boolean(site?.name) },
    { label: "وصف قصير", ok: Boolean(site?.description) },
    { label: "رقم واتساب", ok: Boolean(site?.whatsapp) },
    { label: "منتج أو خدمة", ok: Boolean(site && (site.products.length || site.services.length)) },
    { label: "صورة غلاف", ok: Boolean(site?.coverImage) },
  ];
  const done = checks.filter((c) => c.ok).length;
  return { checks, done, total: checks.length, ready: checks.slice(0, 3).every((c) => c.ok) };
}

export function toBusinessConfig(site: SiteData, slug: string, ownerId: number): BusinessConfig {
  const theme = themeOf(site.themeId);
  return {
    id: `site-${ownerId}`,
    name: site.name,
    slug,
    logo: site.logo || undefined,
    coverImage: site.coverImage || COVER_PRESETS[0].url,
    description: site.description,
    category: site.category || "نشاط محلي",
    phone: site.phone || undefined,
    whatsapp: site.whatsapp || undefined,
    address: site.address || undefined,
    mapsUrl: site.mapsUrl || undefined,
    workingHours: lines(site.workingHours),
    socialLinks: { facebook: site.facebook || undefined, instagram: site.instagram || undefined },
    theme: { primary: theme.primary, accent: theme.accent },
    about: site.about || undefined,
    experience: site.experience || undefined,
    products: site.products.map((p) => {
      const price = priceNumber(p.price);
      return {
        id: p.id,
        name: p.name,
        description: p.description,
        price,
        priceLabel: price === undefined && p.price ? p.price : undefined,
        image: p.image || site.coverImage || COVER_PRESETS[0].url,
        badge: p.badge || undefined,
      };
    }),
    services: site.services.map((s) => {
      const price = priceNumber(s.price);
      return { id: s.id, name: s.name, description: s.description, price, priceLabel: price === undefined && s.price ? s.price : undefined };
    }),
    gallery: lines(site.gallery),
  };
}
