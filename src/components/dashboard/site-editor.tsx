"use client";

import Image from "next/image";
import { useEffect, useMemo, useState, useTransition } from "react";
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Contact,
  ExternalLink,
  Eye,
  EyeOff,
  Info,
  LoaderCircle,
  Package,
  Palette,
  Plus,
  Rocket,
  Save,
  Store,
  Trash2,
  Wrench,
} from "lucide-react";
import { saveSite, type SaveSiteResult } from "@/app/actions/site";
import { TextArea, TextInput } from "@/components/dashboard/editor-fields";
import { ImageTile, ImageUploadButton } from "@/components/dashboard/image-upload";
import {
  COVER_PRESETS,
  newId,
  siteCompleteness,
  THEMES,
  themeOf,
  type SiteData,
  type SiteProduct,
  type SiteService,
} from "@/lib/site-data";

const TABS = [
  { id: "basics", label: "الأساسيات", icon: Store, keys: ["name", "category", "description", "slug"] },
  { id: "look", label: "الشكل", icon: Palette, keys: ["coverImage", "logo"] },
  { id: "products", label: "المنتجات", icon: Package, keys: ["products."] },
  { id: "services", label: "الخدمات", icon: Wrench, keys: ["services."] },
  { id: "about", label: "عن النشاط", icon: Info, keys: ["about", "experience", "gallery"] },
  { id: "contact", label: "التواصل", icon: Contact, keys: ["whatsapp", "phone", "address", "mapsUrl", "facebook", "instagram", "workingHours"] },
] as const;
type TabId = (typeof TABS)[number]["id"];

interface Props {
  initial: SiteData;
  initialSlug: string;
  initialPublished: boolean;
  exists: boolean;
}

export function SiteEditor({ initial, initialSlug, initialPublished, exists }: Props) {
  const [data, setData] = useState<SiteData>(initial);
  const [slug, setSlug] = useState(initialSlug);
  const [published, setPublished] = useState(initialPublished);
  const [saved, setSaved] = useState(exists);
  const [savedSnapshot, setSavedSnapshot] = useState(JSON.stringify({ initial, initialSlug }));
  const [tab, setTab] = useState<TabId>("basics");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [toast, setToast] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();

  const dirty = JSON.stringify({ initial: data, initialSlug: slug }) !== savedSnapshot;
  const completeness = useMemo(() => siteCompleteness(data), [data]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    // in-app links (sidebar/tabs) don't fire beforeunload: confirm those too
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest("a");
      if (!a || a.target === "_blank" || !a.href || a.href.includes("/dashboard/site")) return;
      if (!window.confirm("فيه تعديلات مش محفوظة. تخرج من غير حفظ؟")) {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    document.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("beforeunload", warn);
      document.removeEventListener("click", onClick, true);
    };
  }, [dirty]);
  const theme = themeOf(data.themeId);

  const galleryList = data.gallery.split("\n").map((l) => l.trim()).filter(Boolean);
  const set = <K extends keyof SiteData>(key: K, value: SiteData[K]) => setData((d) => ({ ...d, [key]: value }));
  const errorCount = (keys: readonly string[]) =>
    Object.keys(errors).filter((e) => keys.some((k) => (k.endsWith(".") ? e.startsWith(k) : e === k))).length;

  function submit(publish?: boolean) {
    start(async () => {
      const res: SaveSiteResult = await saveSite({ data, slug, publish });
      setErrors(res.errors ?? {});
      setToast({ ok: res.ok, text: res.message });
      if (res.ok && res.data && res.slug) {
        setData(res.data);
        setSlug(res.slug);
        setPublished(Boolean(res.published));
        setSaved(true);
        setSavedSnapshot(JSON.stringify({ initial: res.data, initialSlug: res.slug }));
      } else if (res.errors) {
        const first = TABS.find((t) => errorCount(t.keys) > 0 || Object.keys(res.errors!).some((e) => t.keys.some((k) => (k.endsWith(".") ? e.startsWith(k) : e === k))));
        if (first) setTab(first.id);
      }
      setTimeout(() => setToast(null), 4500);
    });
  }

  // products / services helpers
  const updateProduct = (i: number, patch: Partial<SiteProduct>) =>
    set("products", data.products.map((p, j) => (j === i ? { ...p, ...patch } : p)));
  const updateService = (i: number, patch: Partial<SiteService>) =>
    set("services", data.services.map((s, j) => (j === i ? { ...s, ...patch } : s)));
  function move<T>(list: T[], i: number, dir: -1 | 1): T[] {
    const j = i + dir;
    if (j < 0 || j >= list.length) return list;
    const copy = [...list];
    [copy[i], copy[j]] = [copy[j], copy[i]];
    return copy;
  }

  return (
    <div className="pb-28">
      {/* header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-bold text-brand">محرر الموقع</p>
          <h1 className="mt-1 text-3xl font-black text-ink">ابنِ موقع نشاطك</h1>
          <p className="mt-2 text-sm text-muted">اكتب بياناتك، اختار الشكل، وانشر بضغطة. التعديلات بتظهر للعملاء بعد الحفظ.</p>
        </div>
        <span className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-sm font-extrabold ${published ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>
          <span className={`size-2 rounded-full ${published ? "animate-pulse bg-emerald-500" : "bg-amber-500"}`} />
          {published ? "منشور" : saved ? "مسودة" : "جديد"}
        </span>
      </div>

      {/* tabs */}
      <div className="mt-6 flex gap-1.5 overflow-x-auto rounded-2xl border border-line bg-white p-1.5 shadow-card" role="tablist">
        {TABS.map(({ id, label, icon: Icon, keys }) => {
          const n = errorCount(keys);
          const on = tab === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={on}
              onClick={() => setTab(id)}
              className={`relative flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition ${on ? "bg-ink text-white shadow" : "text-muted hover:bg-canvas hover:text-ink"}`}
            >
              <Icon size={16} aria-hidden="true" /> {label}
              {id === "products" && data.products.length > 0 && <span className={`rounded-full px-1.5 text-[11px] ${on ? "bg-white/20" : "bg-canvas"}`}>{data.products.length}</span>}
              {id === "services" && data.services.length > 0 && <span className={`rounded-full px-1.5 text-[11px] ${on ? "bg-white/20" : "bg-canvas"}`}>{data.services.length}</span>}
              {n > 0 && <span className="grid size-5 place-items-center rounded-full bg-rose-500 text-[10px] text-white">{n}</span>}
            </button>
          );
        })}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1fr_340px]">
        <div className="min-w-0 animate-fade-up rounded-3xl border border-line bg-white p-5 shadow-card sm:p-8" key={tab}>
          {tab === "basics" && (
            <div className="grid gap-5 sm:grid-cols-2">
              <TextInput label="اسم النشاط *" value={data.name} onChange={(e) => set("name", e.target.value)} error={errors.name} placeholder="مثلاً: أناقة ستور" maxLength={60} />
              <TextInput label="نوع النشاط" value={data.category} onChange={(e) => set("category", e.target.value)} placeholder="مثلاً: ملابس وأزياء" maxLength={40} />
              <TextArea className="sm:col-span-2" label="وصف قصير *" value={data.description} onChange={(e) => set("description", e.target.value)} error={errors.description} placeholder="جملة بتوصف نشاطك وبتظهر أول حاجة في الموقع." maxLength={160} hint={`${data.description.length}/160`} />
              <div className="sm:col-span-2">
                <TextInput
                  label="رابط موقعك"
                  value={slug}
                  dir="ltr"
                  onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))}
                  error={errors.slug}
                  hint="حروف إنجليزي صغيرة وأرقام وشرطة (-)."
                  maxLength={40}
                />
                <p className="mt-2 rounded-xl bg-canvas px-4 py-2.5 text-sm text-muted" dir="ltr">
                  /business/<strong className="text-brand">{slug || "your-shop"}</strong>/
                </p>
              </div>
            </div>
          )}

          {tab === "look" && (
            <div className="space-y-8">
              <div>
                <h3 className="font-extrabold text-ink">لون الموقع</h3>
                <div className="mt-3 grid grid-cols-4 gap-3 sm:grid-cols-8">
                  {THEMES.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => set("themeId", t.id)}
                      aria-label={`لون ${t.name}`}
                      aria-pressed={data.themeId === t.id}
                      className={`group flex flex-col items-center gap-1.5 rounded-2xl border p-2 transition ${data.themeId === t.id ? "border-ink ring-2 ring-ink/10" : "border-line hover:border-brand/40"}`}
                    >
                      <span className="relative block size-10 overflow-hidden rounded-full shadow-inner" style={{ background: `linear-gradient(135deg, ${t.primary} 50%, ${t.accent} 50%)` }}>
                        {data.themeId === t.id && <CheckCircle2 size={18} className="absolute inset-0 m-auto text-white drop-shadow" aria-hidden="true" />}
                      </span>
                      <span className="text-[11px] font-bold text-muted">{t.name}</span>
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <h3 className="font-extrabold text-ink">صورة الغلاف</h3>
                <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {COVER_PRESETS.map((c) => (
                    <button
                      key={c.url}
                      type="button"
                      onClick={() => set("coverImage", c.url)}
                      aria-label={`غلاف ${c.label}`}
                      aria-pressed={data.coverImage === c.url}
                      className={`group relative h-24 overflow-hidden rounded-2xl border-2 transition ${data.coverImage === c.url ? "border-ink" : "border-transparent hover:border-brand/40"}`}
                    >
                      <Image src={c.url} alt="" fill sizes="200px" className="object-cover transition duration-500 group-hover:scale-110" />
                      <span className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                      <span className="absolute bottom-2 right-2 text-xs font-bold text-white">{c.label}</span>
                      {data.coverImage === c.url && <CheckCircle2 size={20} className="absolute left-2 top-2 text-white drop-shadow" aria-hidden="true" />}
                    </button>
                  ))}
                </div>
                {data.coverImage && !COVER_PRESETS.some((c) => c.url === data.coverImage) && (
                  <div className="relative mt-4 h-40 overflow-hidden rounded-2xl border-2 border-ink">
                    <Image src={data.coverImage} alt="صورة الغلاف الحالية" fill sizes="600px" className="object-cover" />
                    <span className="absolute bottom-2 right-2 rounded-full bg-white px-3 py-1 text-xs font-bold text-ink">صورتك</span>
                  </div>
                )}
                <ImageUploadButton className="mt-4" label="ارفع صورة غلاف من جهازك" onUploaded={(u) => set("coverImage", u)} />
                {errors.coverImage && <p className="mt-1 text-xs font-bold text-rose-600">{errors.coverImage}</p>}
                <details className="mt-3 text-sm">
                  <summary className="cursor-pointer font-bold text-muted">أو حط رابط صورة</summary>
                  <TextInput className="mt-3" label="رابط صورة الغلاف" dir="ltr" value={COVER_PRESETS.some((c) => c.url === data.coverImage) || data.coverImage.startsWith("/api/") ? "" : data.coverImage} onChange={(e) => set("coverImage", e.target.value)} placeholder="https://..." />
                </details>
              </div>
              <div>
                <h3 className="font-extrabold text-ink">اللوجو (اختياري)</h3>
                <p className="mt-1 text-xs text-muted">لو مفيش لوجو هنعمل أيقونة من أول حرف في اسم النشاط.</p>
                <ImageTile className="mt-3 size-24" url={data.logo} label="ارفع اللوجو" onChange={(u) => set("logo", u)} />
                {errors.logo && <p className="mt-1 text-xs font-bold text-rose-600">{errors.logo}</p>}
              </div>
            </div>
          )}

          {tab === "products" && (
            <div>
              {data.products.length === 0 && (
                <div className="rounded-2xl border-2 border-dashed border-line p-10 text-center">
                  <Package size={36} className="mx-auto text-brand/40" aria-hidden="true" />
                  <p className="mt-3 font-extrabold text-ink">لسه مفيش منتجات</p>
                  <p className="mt-1 text-sm text-muted">ضيف منتجاتك وكل منتج هيبقى له زرار استفسار على واتساب.</p>
                </div>
              )}
              <div className="space-y-4">
                {data.products.map((p, i) => (
                  <div key={p.id} className="rounded-2xl border border-line bg-canvas/50 p-4 sm:p-5">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                      <ImageTile className="size-28" url={p.image} label="صورة المنتج" onChange={(u) => updateProduct(i, { image: u })} />
                      <div className="grid flex-1 gap-3 sm:grid-cols-2">
                        <TextInput label="اسم المنتج *" value={p.name} onChange={(e) => updateProduct(i, { name: e.target.value })} error={errors[`products.${i}.name`]} maxLength={60} />
                        <TextInput label="السعر" value={p.price} onChange={(e) => updateProduct(i, { price: e.target.value })} placeholder="مثلاً: 450 أو حسب الطلب" maxLength={30} />
                        <TextInput className="sm:col-span-2" label="وصف" value={p.description} onChange={(e) => updateProduct(i, { description: e.target.value })} maxLength={200} />
                        <TextInput label="شارة (اختياري)" value={p.badge} onChange={(e) => updateProduct(i, { badge: e.target.value })} placeholder="مثلاً: جديد" maxLength={20} />
                        {errors[`products.${i}.image`] && <p className="text-xs font-bold text-rose-600 sm:col-span-2">{errors[`products.${i}.image`]}</p>}
                      </div>
                    </div>
                    <div className="mt-3 flex justify-end gap-1">
                      <button type="button" onClick={() => set("products", move(data.products, i, -1))} disabled={i === 0} className="grid size-9 place-items-center rounded-lg text-muted hover:bg-white disabled:opacity-30" aria-label="تحريك لفوق"><ArrowUp size={16} /></button>
                      <button type="button" onClick={() => set("products", move(data.products, i, 1))} disabled={i === data.products.length - 1} className="grid size-9 place-items-center rounded-lg text-muted hover:bg-white disabled:opacity-30" aria-label="تحريك لتحت"><ArrowDown size={16} /></button>
                      <button type="button" onClick={() => set("products", data.products.filter((_, j) => j !== i))} className="inline-flex items-center gap-1.5 rounded-lg px-3 text-sm font-bold text-rose-600 hover:bg-rose-50"><Trash2 size={15} aria-hidden="true" /> حذف</button>
                    </div>
                  </div>
                ))}
              </div>
              <button type="button" disabled={data.products.length >= 24} onClick={() => set("products", [...data.products, { id: newId(), name: "", description: "", price: "", image: "", badge: "" }])} className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-brand/30 py-4 font-bold text-brand transition hover:border-brand hover:bg-brand-soft disabled:opacity-40">
                <Plus size={18} aria-hidden="true" /> إضافة منتج
              </button>
            </div>
          )}

          {tab === "services" && (
            <div>
              {data.services.length === 0 && (
                <div className="rounded-2xl border-2 border-dashed border-line p-10 text-center">
                  <Wrench size={36} className="mx-auto text-brand/40" aria-hidden="true" />
                  <p className="mt-3 font-extrabold text-ink">لسه مفيش خدمات</p>
                  <p className="mt-1 text-sm text-muted">لو نشاطك بيقدم خدمات (توصيل، صيانة، تغليف…) ضيفها هنا.</p>
                </div>
              )}
              <div className="space-y-4">
                {data.services.map((s, i) => (
                  <div key={s.id} className="rounded-2xl border border-line bg-canvas/50 p-4 sm:p-5">
                    <div className="grid gap-3 sm:grid-cols-2">
                      <TextInput label="اسم الخدمة *" value={s.name} onChange={(e) => updateService(i, { name: e.target.value })} error={errors[`services.${i}.name`]} maxLength={60} />
                      <TextInput label="السعر" value={s.price} onChange={(e) => updateService(i, { price: e.target.value })} placeholder="مثلاً: 200 أو يحدد بعد المعاينة" maxLength={30} />
                      <TextArea className="sm:col-span-2" label="وصف" value={s.description} onChange={(e) => updateService(i, { description: e.target.value })} maxLength={240} />
                    </div>
                    <div className="mt-3 flex justify-end gap-1">
                      <button type="button" onClick={() => set("services", move(data.services, i, -1))} disabled={i === 0} className="grid size-9 place-items-center rounded-lg text-muted hover:bg-white disabled:opacity-30" aria-label="تحريك لفوق"><ArrowUp size={16} /></button>
                      <button type="button" onClick={() => set("services", move(data.services, i, 1))} disabled={i === data.services.length - 1} className="grid size-9 place-items-center rounded-lg text-muted hover:bg-white disabled:opacity-30" aria-label="تحريك لتحت"><ArrowDown size={16} /></button>
                      <button type="button" onClick={() => set("services", data.services.filter((_, j) => j !== i))} className="inline-flex items-center gap-1.5 rounded-lg px-3 text-sm font-bold text-rose-600 hover:bg-rose-50"><Trash2 size={15} aria-hidden="true" /> حذف</button>
                    </div>
                  </div>
                ))}
              </div>
              <button type="button" disabled={data.services.length >= 24} onClick={() => set("services", [...data.services, { id: newId(), name: "", description: "", price: "" }])} className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-brand/30 py-4 font-bold text-brand transition hover:border-brand hover:bg-brand-soft disabled:opacity-40">
                <Plus size={18} aria-hidden="true" /> إضافة خدمة
              </button>
            </div>
          )}

          {tab === "about" && (
            <div className="grid gap-5">
              <TextArea label="حكاية نشاطك" value={data.about} onChange={(e) => set("about", e.target.value)} placeholder="بدأنا إمتى؟ بنقدم إيه؟ إيه اللي يميزنا؟" maxLength={1200} className="[&_textarea]:min-h-36" />
              <TextInput label="ميزة أو خبرة" value={data.experience} onChange={(e) => set("experience", e.target.value)} placeholder="مثلاً: أكثر من 10 سنين خبرة" maxLength={80} />
              <div>
                <h3 className="text-sm font-bold text-ink">معرض الصور</h3>
                <p className="mt-1 text-xs text-muted">صور من محلك أو شغلك (لحد 8 صور).</p>
                <div className="mt-3 flex flex-wrap gap-3">
                  {galleryList.map((url, i) => (
                    <ImageTile
                      key={url + i}
                      className="size-24"
                      url={url}
                      onChange={(u) => set("gallery", (u ? galleryList.map((g, j) => (j === i ? u : g)) : galleryList.filter((_, j) => j !== i)).join("\n"))}
                    />
                  ))}
                  {galleryList.length < 8 && (
                    <ImageTile key={`new-${galleryList.length}`} className="size-24" url="" label="أضف صورة" onChange={(u) => u && set("gallery", [...galleryList, u].join("\n"))} />
                  )}
                </div>
                {errors.gallery && <p className="mt-1 text-xs font-bold text-rose-600">{errors.gallery}</p>}
              </div>
            </div>
          )}

          {tab === "contact" && (
            <div className="grid gap-5 sm:grid-cols-2">
              <TextInput label="رقم واتساب *" dir="ltr" inputMode="numeric" value={data.whatsapp} onChange={(e) => set("whatsapp", e.target.value)} error={errors.whatsapp} placeholder="01012345678" hint="اكتبه زي ما هو على موبايلك — هنضيف كود مصر (+20) تلقائياً." />
              <TextInput label="رقم التليفون" dir="ltr" inputMode="tel" value={data.phone} onChange={(e) => set("phone", e.target.value)} error={errors.phone} placeholder="010xxxxxxxx" />
              <TextInput className="sm:col-span-2" label="العنوان" value={data.address} onChange={(e) => set("address", e.target.value)} maxLength={200} />
              <TextInput className="sm:col-span-2" label="رابط الخريطة" dir="ltr" value={data.mapsUrl} onChange={(e) => set("mapsUrl", e.target.value)} error={errors.mapsUrl} placeholder="https://maps.google.com/..." />
              <TextArea className="sm:col-span-2" label="مواعيد العمل" value={data.workingHours} onChange={(e) => set("workingHours", e.target.value)} placeholder={"السبت – الخميس: 10 ص – 10 م\nالجمعة: إجازة"} hint="كل موعد في سطر." />
              <TextInput label="فيسبوك" dir="ltr" value={data.facebook} onChange={(e) => set("facebook", e.target.value)} error={errors.facebook} placeholder="https://facebook.com/..." />
              <TextInput label="إنستجرام" dir="ltr" value={data.instagram} onChange={(e) => set("instagram", e.target.value)} error={errors.instagram} placeholder="https://instagram.com/..." />
            </div>
          )}
        </div>

        {/* live preview */}
        <aside className="hidden xl:block">
          <div className="sticky top-8">
            <p className="mb-3 text-center text-xs font-extrabold tracking-wider text-muted">معاينة مباشرة</p>
            <div className="mx-auto w-[300px] rounded-[44px] border-[10px] border-ink bg-ink shadow-soft">
              <div className="relative h-[560px] overflow-hidden rounded-[34px] bg-white">
                <div className="absolute left-1/2 top-2 z-10 h-5 w-24 -translate-x-1/2 rounded-full bg-ink" aria-hidden="true" />
                <div className="h-full overflow-y-auto">
                  <div className="relative h-56">
                    {data.coverImage && <Image src={data.coverImage} alt="" fill sizes="300px" className="object-cover" />}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/10" />
                    <div className="absolute bottom-4 right-4 left-4 text-white">
                      <span className="rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-bold backdrop-blur">{data.category || "نوع النشاط"}</span>
                      <p className="mt-1.5 text-xl font-black leading-tight">{data.name || "اسم نشاطك"}</p>
                      <p className="mt-1 line-clamp-2 text-[11px] leading-5 text-white/80">{data.description || "الوصف القصير هيظهر هنا."}</p>
                      <span className="mt-2 inline-block rounded-lg px-3 py-1.5 text-[11px] font-bold" style={{ backgroundColor: theme.primary }}>اسألنا على واتساب</span>
                    </div>
                  </div>
                  <div className="p-3" style={{ backgroundColor: theme.accent }}>
                    <p className="text-[11px] font-black" style={{ color: theme.primary }}>{data.products.length ? "منتجاتنا" : data.services.length ? "خدماتنا" : "منتجاتك هتظهر هنا"}</p>
                    <div className="mt-2 grid grid-cols-2 gap-2">
                      {data.products.slice(0, 4).map((p) => (
                        <div key={p.id} className="overflow-hidden rounded-xl bg-white shadow-sm">
                          <div className="relative h-20 bg-canvas">{(p.image || data.coverImage) && <Image src={p.image || data.coverImage} alt="" fill sizes="140px" className="object-cover" />}</div>
                          <p className="truncate px-2 pt-1.5 text-[10px] font-bold text-ink">{p.name || "منتج"}</p>
                          <p className="px-2 pb-2 text-[10px] font-black" style={{ color: theme.primary }}>{p.price || "—"}</p>
                        </div>
                      ))}
                      {data.products.length === 0 && data.services.slice(0, 4).map((s) => (
                        <div key={s.id} className="rounded-xl bg-white p-2 shadow-sm">
                          <p className="truncate text-[10px] font-bold text-ink">{s.name || "خدمة"}</p>
                          <p className="text-[10px] font-black" style={{ color: theme.primary }}>{s.price || "—"}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="mt-5 rounded-2xl border border-line bg-white p-4 shadow-card">
              <p className="text-sm font-extrabold text-ink">جاهزية النشر</p>
              <ul className="mt-3 space-y-2">
                {completeness.checks.map((c) => (
                  <li key={c.label} className={`flex items-center gap-2 text-sm ${c.ok ? "text-brand" : "text-muted"}`}>
                    {c.ok ? <CheckCircle2 size={16} aria-hidden="true" /> : <span className="size-4 rounded-full border-2 border-line" aria-hidden="true" />}
                    {c.label}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </aside>
      </div>

      {/* sticky action bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white/90 backdrop-blur-xl lg:pr-72">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 py-2.5 sm:gap-3 sm:px-8 sm:py-3">
          <p className="hidden text-sm font-bold text-muted sm:block">
            {pending ? "جاري الحفظ…" : dirty ? <span className="text-amber-700">● فيه تعديلات مش محفوظة</span> : saved ? <span className="text-brand">✓ كل التعديلات محفوظة</span> : "ابدأ بكتابة بياناتك"}
          </p>
          <span className={`size-2.5 shrink-0 rounded-full sm:hidden ${dirty ? "bg-amber-500" : "bg-brand"}`} title={dirty ? "فيه تعديلات مش محفوظة" : "محفوظ"} aria-hidden="true" />
          <div className="flex flex-1 justify-end gap-2 sm:flex-none">
            {saved && (
              <a href={`/business/${slug}/`} target="_blank" rel="noreferrer" className="button-secondary !px-3 !py-2.5 sm:!px-6" aria-label="معاينة الموقع">
                <Eye size={16} aria-hidden="true" /> <span className="hidden sm:inline">معاينة</span> <ExternalLink size={13} className="hidden sm:block" aria-hidden="true" />
              </a>
            )}
            <button type="button" disabled={pending} onClick={() => submit()} className="button-secondary !px-4 !py-2.5 disabled:opacity-60 sm:!px-6">
              {pending ? <LoaderCircle size={16} className="animate-spin" aria-hidden="true" /> : <Save size={16} aria-hidden="true" />} حفظ
            </button>
            {published ? (
              <button type="button" disabled={pending} onClick={() => submit(false)} className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-white px-3 py-2.5 text-sm font-bold text-rose-600 transition hover:bg-rose-50 disabled:opacity-60 sm:px-5">
                <EyeOff size={16} aria-hidden="true" /> <span className="hidden sm:inline">إيقاف النشر</span><span className="sm:hidden">إيقاف</span>
              </button>
            ) : (
              <button type="button" disabled={pending} onClick={() => submit(true)} className="button-primary !py-2.5 disabled:opacity-60">
                <Rocket size={16} aria-hidden="true" /> {dirty || !saved ? "احفظ وانشر" : "انشر الموقع"}
              </button>
            )}
          </div>
        </div>
      </div>

      {toast && (
        <div role="status" className={`fixed bottom-24 left-1/2 z-50 flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 animate-fade-up items-center justify-center gap-2.5 rounded-2xl px-5 py-3.5 text-center text-sm font-bold text-white shadow-soft ${toast.ok ? "bg-ink" : "bg-rose-600"}`}>
          {toast.ok ? <CheckCircle2 size={18} className="text-lime" aria-hidden="true" /> : <AlertCircle size={18} aria-hidden="true" />}
          {toast.text}
        </div>
      )}
    </div>
  );
}
