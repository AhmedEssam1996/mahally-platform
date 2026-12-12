import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import {
  ArrowDown,
  Clock3,
  Eye,
  Facebook,
  Instagram,
  MapPin,
  MessageCircle,
  Phone,
  Quote,
  Sparkles,
  Star,
} from "lucide-react";
import type { BusinessConfig } from "@/types/business";
import { formatEGP } from "@/lib/format";
import { getGeneralInquiry, getProductInquiry, getServiceInquiry } from "@/lib/whatsapp";
import { WhatsAppLink } from "@/components/shared/whatsapp-link";
import { BusinessHeader } from "@/components/business/business-header";
import { LogoMark } from "@/components/shared/logo";
import { Reveal } from "@/components/shared/reveal";

interface BusinessSiteProps {
  business: BusinessConfig;
  isDemo?: boolean;
  preview?: boolean;
}

function SectionTitle({ eyebrow, title, text, center = false }: { eyebrow: string; title: string; text?: string; center?: boolean }) {
  return (
    <Reveal className={center ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      <p className={`inline-flex items-center gap-2 rounded-full bg-[var(--a)] px-3.5 py-1.5 text-xs font-extrabold text-[var(--p)]`}>
        <Sparkles size={13} aria-hidden="true" /> {eyebrow}
      </p>
      <h2 className="mt-4 text-3xl font-black leading-tight tracking-tight text-ink sm:text-5xl">{title}</h2>
      {text && <p className="mt-4 text-base leading-8 text-muted sm:text-lg">{text}</p>}
    </Reveal>
  );
}

export function BusinessSite({ business, isDemo = true, preview = false }: BusinessSiteProps) {
  const { primary, accent } = business.theme;
  const vars = { "--p": primary, "--a": accent } as CSSProperties;
  const priceText = (price?: number, label?: string) => (price !== undefined ? formatEGP(price) : label);
  const hasContact = Boolean(
    business.address || business.phone || business.whatsapp || business.workingHours?.length ||
      business.socialLinks?.facebook || business.socialLinks?.instagram,
  );
  const tickerItems = [
    ...(business.products?.map((p) => p.name) ?? []),
    ...(business.services?.map((s) => s.name) ?? []),
  ].slice(0, 10);
  const banner = preview
    ? { tone: "bg-ink text-white", short: "معاينة — الموقع مش منشور لسه", text: "معاينة: الموقع ده مش منشور، وإنت بس اللي شايفه. انشره من لوحة التحكم.", href: "/dashboard/site/", link: "لوحة التحكم" }
    : isDemo && business.demoNotice
      ? { tone: "bg-amber-50 text-amber-950", short: "نموذج تجريبي — البيانات للتوضيح فقط", text: business.demoNotice, href: "/demos/", link: "← النماذج" }
      : null;
  const aboutImage = business.gallery?.[1] ?? business.gallery?.[0] ?? business.coverImage;

  return (
    <main className="min-h-screen overflow-x-clip bg-white" style={vars}>
      {banner && (
        <div className={`fixed inset-x-0 top-0 z-50 flex h-9 items-center justify-center gap-2 px-4 text-center text-[11px] font-bold leading-4 sm:text-xs ${banner.tone}`}>
          {preview && <Eye size={14} className="shrink-0" aria-hidden="true" />}
          <span className="truncate sm:hidden">{banner.short}</span>
          <span className="hidden truncate sm:inline">{banner.text}</span>
          <Link href={banner.href} className="shrink-0 underline underline-offset-2">{banner.link}</Link>
        </div>
      )}
      <BusinessHeader business={business} offsetTop={Boolean(banner)} />

      {/* ---------- HERO ---------- */}
      <section className="relative isolate flex min-h-[100svh] items-end overflow-hidden bg-ink text-white">
        <div className="kenburns absolute inset-0 -z-20">
          <Image src={business.coverImage} alt={`صورة غلاف ${business.name}`} fill priority sizes="100vw" className="object-cover" />
        </div>
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/90 via-black/45 to-black/30" />
        <div className="absolute inset-0 -z-10 opacity-60" style={{ background: `radial-gradient(60% 50% at 85% 100%, ${primary}cc, transparent 70%)` }} />

        <div className="container-shell w-full pb-14 pt-40 sm:pb-20">
          <div className="grid items-end gap-10 lg:grid-cols-[1.4fr_.6fr]">
            <div className="animate-fade-up">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-sm font-bold backdrop-blur-md">
                <span className="size-2 animate-pulse rounded-full bg-[var(--a)]" /> {business.category}
              </span>
              <h1 className="mt-6 text-5xl font-black leading-[1.15] tracking-tight drop-shadow-lg sm:text-7xl lg:text-8xl">{business.name}</h1>
              <p className="mt-6 max-w-xl text-lg leading-8 text-white/85 sm:text-xl">{business.description}</p>
              <div className="mt-9 flex flex-wrap gap-3">
                <WhatsAppLink
                  number={business.whatsapp}
                  message={getGeneralInquiry(business.name)}
                  label="اطلب على واتساب"
                  className="shine inline-flex items-center gap-2 rounded-2xl bg-[var(--p)] px-7 py-4 text-base font-extrabold text-white shadow-2xl transition hover:-translate-y-0.5"
                />
                <a
                  href={business.products?.length ? "#products" : business.services?.length ? "#services" : "#contact"}
                  className="inline-flex items-center gap-2 rounded-2xl border border-white/30 bg-white/10 px-7 py-4 text-base font-extrabold backdrop-blur-md transition hover:bg-white hover:text-ink"
                >
                  اكتشف المزيد <ArrowDown size={18} className="animate-bounce" aria-hidden="true" />
                </a>
              </div>
            </div>

            {(business.workingHours?.length || business.address) && (
              <div className="hidden animate-fade-up space-y-3 [animation-delay:250ms] lg:block">
                {business.workingHours?.[0] && (
                  <div className="animate-float rounded-2xl border border-white/20 bg-white/10 p-4 backdrop-blur-xl">
                    <div className="flex items-center gap-3">
                      <span className="grid size-10 place-items-center rounded-xl bg-white text-[var(--p)]"><Clock3 size={19} aria-hidden="true" /></span>
                      <div><p className="text-xs text-white/65">مواعيد العمل</p><p className="text-sm font-extrabold">{business.workingHours[0]}</p></div>
                    </div>
                  </div>
                )}
                {business.address && (
                  <div className="animate-float-slow rounded-2xl border border-white/20 bg-white/10 p-4 backdrop-blur-xl">
                    <div className="flex items-center gap-3">
                      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white text-[var(--p)]"><MapPin size={19} aria-hidden="true" /></span>
                      <div className="min-w-0"><p className="text-xs text-white/65">العنوان</p><p className="line-clamp-2 text-sm font-extrabold">{business.address}</p></div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ---------- TICKER ---------- */}
      {tickerItems.length > 2 && (
        <div className="overflow-hidden border-y border-black/5 bg-[var(--p)] py-4 text-white" aria-hidden="true">
          <div className="marquee gap-10">
            {[...tickerItems, ...tickerItems, ...tickerItems, ...tickerItems].map((t, i) => (
              <span key={i} className="flex shrink-0 items-center gap-10 text-lg font-black">
                {t} <Star size={16} fill="currentColor" className="opacity-60" />
              </span>
            ))}
          </div>
        </div>
      )}

      {/* ---------- PRODUCTS ---------- */}
      {business.products && business.products.length > 0 && (
        <section id="products" className="section-space scroll-mt-24" style={{ backgroundColor: `${accent}66` }}>
          <div className="container-shell">
            <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
              <SectionTitle eyebrow="اختياراتنا" title="منتجات مختارة بعناية" text="تصفح المنتجات واسأل عن أي قطعة بضغطة على واتساب." />
              <span className="rounded-full bg-white px-4 py-2 text-sm font-extrabold text-[var(--p)] shadow-card">{business.products.length} منتج</span>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
              {business.products.map((product, i) => (
                <Reveal key={product.id} delay={(i % 4) * 90} as="article" className="group flex flex-col overflow-hidden rounded-[22px] bg-white p-1.5 shadow-card transition duration-500 hover:-translate-y-2 hover:shadow-soft sm:rounded-[28px] sm:p-2.5">
                  <div className="relative aspect-[4/5] overflow-hidden rounded-[18px] bg-canvas sm:rounded-[22px]">
                    <Image src={product.image} alt={product.name} fill sizes="(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 25vw" className="object-cover transition duration-700 group-hover:scale-110" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 transition duration-500 group-hover:opacity-100" />
                    {product.badge && (
                      <span className="absolute right-2 top-2 rounded-full bg-[var(--p)] px-2.5 py-1 text-[10px] font-extrabold text-white shadow-lg sm:right-3 sm:top-3 sm:px-3 sm:py-1.5 sm:text-xs">{product.badge}</span>
                    )}
                    {priceText(product.price, product.priceLabel) && (
                      <span className="absolute bottom-2 left-2 rounded-full bg-white/95 px-2.5 py-1 text-xs font-black text-ink shadow-lg backdrop-blur sm:bottom-3 sm:left-3 sm:px-3.5 sm:py-1.5 sm:text-sm">
                        {priceText(product.price, product.priceLabel)}
                      </span>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col px-1.5 pb-1.5 pt-3 sm:px-2.5 sm:pb-2 sm:pt-4">
                    <h3 className="text-sm font-black leading-snug text-ink sm:text-lg">{product.name}</h3>
                    {product.description && <p className="mt-1 line-clamp-2 flex-1 text-xs leading-5 text-muted sm:mt-1.5 sm:text-sm sm:leading-6">{product.description}</p>}
                    <WhatsAppLink
                      number={business.whatsapp}
                      message={getProductInquiry(product.name)}
                      label="اطلب المنتج"
                      className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[var(--a)] px-2 py-2.5 text-xs font-extrabold text-[var(--p)] transition group-hover:bg-[var(--p)] group-hover:text-white sm:mt-4 sm:gap-2 sm:rounded-2xl sm:px-3 sm:py-3 sm:text-sm"
                    />
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ---------- SERVICES ---------- */}
      {business.services && business.services.length > 0 && (
        <section id="services" className="section-space scroll-mt-24">
          <div className="container-shell">
            <SectionTitle eyebrow="نهتم بتفاصيلك" title="خدماتنا" text="كل خدمة ليها زرار استفسار مباشر — اسأل وإحنا نرد." />
            <div className="mt-12 grid gap-5 md:grid-cols-2">
              {business.services.map((service, i) => (
                <Reveal key={service.id} delay={(i % 2) * 100} as="article" className="group relative overflow-hidden rounded-[28px] border border-line bg-white p-7 transition duration-500 hover:-translate-y-1 hover:border-transparent hover:shadow-soft sm:p-9">
                  <div className="absolute inset-0 -z-0 opacity-0 transition duration-500 group-hover:opacity-100" style={{ background: `linear-gradient(135deg, ${accent}, transparent 70%)` }} aria-hidden="true" />
                  <div className="relative">
                    <div className="flex items-start justify-between gap-4">
                      <span className="text-5xl font-black leading-none text-[var(--a)] transition group-hover:text-[var(--p)]">{String(i + 1).padStart(2, "0")}</span>
                      {priceText(service.price, service.priceLabel) && (
                        <span className="rounded-full bg-[var(--a)] px-3.5 py-1.5 text-sm font-extrabold text-[var(--p)]">{priceText(service.price, service.priceLabel)}</span>
                      )}
                    </div>
                    <h3 className="mt-6 text-2xl font-black text-ink">{service.name}</h3>
                    {service.description && <p className="mt-3 leading-7 text-muted">{service.description}</p>}
                    <WhatsAppLink
                      number={business.whatsapp}
                      message={getServiceInquiry(service.name)}
                      label="استفسر عن الخدمة"
                      className="mt-6 inline-flex items-center gap-2 rounded-xl px-0 text-sm font-extrabold text-[var(--p)] transition group-hover:gap-3"
                    />
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ---------- ABOUT ---------- */}
      {business.about && (
        <section id="about" className="section-space scroll-mt-24 overflow-hidden" style={{ backgroundColor: `${accent}99` }}>
          <div className="container-shell grid items-center gap-14 lg:grid-cols-2">
            <Reveal className="relative">
              <div className="relative aspect-[4/3.4] overflow-hidden rounded-[36px] shadow-soft">
                <Image src={aboutImage} alt={`من داخل ${business.name}`} fill sizes="(max-width: 1024px) 90vw, 45vw" className="object-cover" />
              </div>
              <div className="absolute -bottom-8 -left-3 hidden h-40 w-40 rounded-[32px] bg-[var(--p)] opacity-90 sm:block" aria-hidden="true" />
              {business.experience && (
                <div className="absolute -bottom-6 right-6 max-w-[260px] animate-float rounded-3xl bg-white p-5 shadow-soft">
                  <span className="grid size-11 place-items-center rounded-2xl bg-[var(--p)] text-white"><Star size={20} fill="currentColor" aria-hidden="true" /></span>
                  <p className="mt-3 text-lg font-black leading-snug text-ink">{business.experience}</p>
                </div>
              )}
            </Reveal>
            <div>
              <SectionTitle eyebrow="حكايتنا" title={`عن ${business.name}`} />
              <Reveal delay={120}>
                <p className="mt-6 whitespace-pre-line text-lg leading-9 text-muted">{business.about}</p>
                <WhatsAppLink
                  number={business.whatsapp}
                  message={getGeneralInquiry(business.name)}
                  label="كلّمنا"
                  className="mt-8 inline-flex items-center gap-2 rounded-2xl bg-ink px-6 py-3.5 text-sm font-extrabold text-white transition hover:-translate-y-0.5"
                />
              </Reveal>
            </div>
          </div>
        </section>
      )}

      {/* ---------- GALLERY ---------- */}
      {business.gallery && business.gallery.length > 0 && (
        <section id="gallery" className="section-space scroll-mt-24">
          <div className="container-shell">
            <SectionTitle eyebrow="من داخل المكان" title="معرض الصور" center />
            <div className="mt-12 grid auto-rows-[170px] grid-cols-2 gap-3 sm:auto-rows-[230px] sm:grid-cols-4 sm:gap-4">
              {business.gallery.slice(0, 8).map((image, index) => (
                <Reveal
                  key={image + index}
                  delay={(index % 4) * 80}
                  className={`group relative overflow-hidden rounded-[24px] bg-canvas ${index === 0 ? "col-span-2 row-span-2" : ""} ${index === 3 ? "sm:col-span-2" : ""}`}
                >
                  <Image src={image} alt={`صورة ${index + 1} من ${business.name}`} fill sizes="(max-width: 640px) 50vw, 33vw" className="object-cover transition duration-700 group-hover:scale-110" />
                  <div className="absolute inset-0 bg-[var(--p)] opacity-0 mix-blend-multiply transition duration-500 group-hover:opacity-25" />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ---------- TESTIMONIALS ---------- */}
      {business.testimonials && business.testimonials.length > 0 && (
        <section className="section-space bg-canvas">
          <div className="container-shell">
            <SectionTitle eyebrow="كلام يفرحنا" title="آراء العملاء" center />
            <div className="mx-auto mt-12 grid max-w-4xl gap-5 sm:grid-cols-2">
              {business.testimonials.map((t, i) => (
                <Reveal key={t.id} delay={i * 100} as="figure" className="relative rounded-[28px] bg-white p-8 shadow-card">
                  <Quote size={40} className="absolute left-6 top-6 text-[var(--a)]" aria-hidden="true" />
                  <div className="flex gap-1 text-amber-400" aria-label="تقييم توضيحي">
                    {Array.from({ length: 5 }, (_, k) => <Star key={k} size={16} fill="currentColor" aria-hidden="true" />)}
                  </div>
                  <blockquote className="mt-5 text-lg leading-8 text-ink">“{t.quote}”</blockquote>
                  <figcaption className="mt-6 flex items-center gap-3">
                    <span className="grid size-10 place-items-center rounded-full bg-[var(--p)] font-black text-white">{t.name.slice(0, 1)}</span>
                    <span><span className="block text-sm font-extrabold">{t.name}</span>{t.detail && <span className="block text-xs text-muted">{t.detail}</span>}</span>
                  </figcaption>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ---------- CONTACT ---------- */}
      {hasContact && (
        <section id="contact" className="section-space scroll-mt-24">
          <div className="container-shell">
            <Reveal className="relative overflow-hidden rounded-[40px] p-7 text-white shadow-soft sm:p-12 lg:p-16" style={{ background: `linear-gradient(135deg, ${primary}, #111a16)` }}>
              <div className="bg-dots-light pointer-events-none absolute inset-0" aria-hidden="true" />
              <div className="pointer-events-none absolute -left-20 -top-20 size-80 rounded-full opacity-40 blur-3xl" style={{ backgroundColor: accent }} aria-hidden="true" />
              <div className="relative grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:items-center">
                <div>
                  <p className="text-sm font-extrabold text-white/70">يسعدنا تواصلك</p>
                  <h2 className="mt-3 text-4xl font-black leading-tight sm:text-5xl">زورنا أو كلّمنا</h2>
                  <p className="mt-4 max-w-md leading-8 text-white/75">عندك سؤال عن منتج أو خدمة؟ ابعت رسالة ونرد عليك في أسرع وقت.</p>
                  <WhatsAppLink
                    number={business.whatsapp}
                    message={getGeneralInquiry(business.name)}
                    label="ابدأ محادثة واتساب"
                    className="shine mt-8 inline-flex items-center gap-2 rounded-2xl bg-white px-7 py-4 text-base font-extrabold text-ink shadow-2xl transition hover:-translate-y-0.5"
                  />
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  {business.address && (
                    <div className="rounded-3xl border border-white/15 bg-white/10 p-5 backdrop-blur sm:col-span-2">
                      <MapPin size={22} aria-hidden="true" />
                      <h3 className="mt-3 font-extrabold">العنوان</h3>
                      <p className="mt-1 text-sm leading-6 text-white/75">{business.address}</p>
                      {business.mapsUrl && <a className="mt-3 inline-block text-sm font-bold underline underline-offset-4" href={business.mapsUrl} target="_blank" rel="noreferrer">افتح الخريطة ↗</a>}
                    </div>
                  )}
                  {business.workingHours && business.workingHours.length > 0 && (
                    <div className="rounded-3xl border border-white/15 bg-white/10 p-5 backdrop-blur">
                      <Clock3 size={22} aria-hidden="true" />
                      <h3 className="mt-3 font-extrabold">مواعيد العمل</h3>
                      <ul className="mt-1 space-y-1 text-sm leading-6 text-white/75">{business.workingHours.map((h) => <li key={h}>{h}</li>)}</ul>
                    </div>
                  )}
                  {business.phone && (
                    <a href={`tel:${business.phone}`} className="rounded-3xl border border-white/15 bg-white/10 p-5 backdrop-blur transition hover:bg-white/20">
                      <Phone size={22} aria-hidden="true" />
                      <h3 className="mt-3 font-extrabold">اتصل بنا</h3>
                      <p className="mt-1 text-sm text-white/75" dir="ltr">{business.phone}</p>
                    </a>
                  )}
                  {(business.socialLinks?.facebook || business.socialLinks?.instagram) && (
                    <div className="rounded-3xl border border-white/15 bg-white/10 p-5 backdrop-blur">
                      <MessageCircle size={22} aria-hidden="true" />
                      <h3 className="mt-3 font-extrabold">تابعنا</h3>
                      <div className="mt-3 flex gap-2">
                        {business.socialLinks.facebook && <a href={business.socialLinks.facebook} target="_blank" rel="noreferrer" aria-label="فيسبوك" className="grid size-10 place-items-center rounded-xl bg-white/15 transition hover:bg-white hover:text-ink"><Facebook size={18} /></a>}
                        {business.socialLinks.instagram && <a href={business.socialLinks.instagram} target="_blank" rel="noreferrer" aria-label="إنستجرام" className="grid size-10 place-items-center rounded-xl bg-white/15 transition hover:bg-white hover:text-ink"><Instagram size={18} /></a>}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      )}

      {/* ---------- FOOTER ---------- */}
      <footer className="border-t border-line py-8">
        <div className="container-shell flex flex-col items-center justify-between gap-4 text-sm text-muted sm:flex-row">
          <span className="font-black text-ink">© {new Date().getFullYear()} {business.name}</span>
          <Link href="/" className="inline-flex items-center gap-2 rounded-full border border-line px-3 py-1.5 text-xs font-bold transition hover:border-brand hover:text-brand">
            <LogoMark className="size-5" /> {isDemo ? "موقع تجريبي من محلّي" : "صُنع بواسطة محلّي"}
          </Link>
        </div>
      </footer>

      {business.whatsapp && (
        <WhatsAppLink
          number={business.whatsapp}
          message={getGeneralInquiry(business.name)}
          label="تواصل عبر واتساب"
          className="pulse-ring fixed bottom-5 left-5 z-40 inline-flex size-16 items-center justify-center rounded-full bg-[#1fbf67] text-white shadow-2xl transition hover:scale-110"
        >
          <MessageCircle size={28} aria-hidden="true" />
        </WhatsAppLink>
      )}
    </main>
  );
}
