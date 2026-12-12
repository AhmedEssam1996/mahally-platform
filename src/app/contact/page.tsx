import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpLeft,
  Clock3,
  LayoutTemplate,
  MessageCircle,
  ShieldCheck,
  UserPlus,
} from "lucide-react";
import { MarketingShell } from "@/components/layout/marketing-shell";
import { Highlight, PageHero } from "@/components/marketing/page-hero";
import { createWhatsAppUrl, platformWhatsApp } from "@/lib/whatsapp";
import { formatPaymentNumber } from "@/lib/payment";

export const metadata: Metadata = {
  title: "تواصل معنا",
  description: "ابدأ الحديث عن موقع نشاطك المحلي مع فريق محلّي.",
};

const expectations = [
  { icon: MessageCircle, title: "محادثة قصيرة", text: "نسمع عن نشاطك وإيه اللي تحب تعرضه." },
  { icon: LayoutTemplate, title: "تصور واضح", text: "نرشح لك الشكل والمحتوى والباقة المناسبة." },
  { icon: Clock3, title: "موعد وتكلفة", text: "نتفق على الوقت والسعر قبل أي التزام." },
];

export default function ContactPage() {
  const contactUrl = createWhatsAppUrl(
    platformWhatsApp,
    "مرحباً، أريد معرفة المزيد عن إنشاء موقع لنشاطي على محلّي.",
  );

  return (
    <MarketingShell>
      <main className="bg-canvas">
        <PageHero
          crumb="تواصل معنا"
          eyebrow="تواصل مع محلّي"
          title={<>خلينا <Highlight>نسمع عن مشروعك</Highlight></>}
          description="قول لنا نشاطك وإيه اللي تحب تظهره على موقعك، ونرجع لك بتصور واضح للخطوات والباقة المناسبة."
        />

        <section className="pb-20">
          <div className="container-shell grid gap-6 lg:grid-cols-[1.15fr_.85fr]">
            {/* channels */}
            <div className="grid gap-5 sm:grid-cols-2">
              <article className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand to-brand-dark p-7 text-white shadow-soft sm:col-span-2">
                <div className="bg-dots-light pointer-events-none absolute inset-0" aria-hidden="true" />
                <div className="pointer-events-none absolute -left-10 -top-10 size-48 rounded-full bg-lime/20 blur-3xl" aria-hidden="true" />
                <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-4">
                    <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-white/15 text-lime backdrop-blur">
                      <MessageCircle size={26} aria-hidden="true" />
                    </span>
                    <div>
                      <h2 className="text-xl font-black">أسرع طريقة: واتساب</h2>
                      <p className="mt-1.5 leading-7 text-white/75">ابعت رسالة ونرد عليك بتفاصيل كل حاجة.</p>
                    </div>
                  </div>
                  {contactUrl ? (
                    <a href={contactUrl} target="_blank" rel="noreferrer" className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-extrabold text-brand shadow-lg transition hover:-translate-y-0.5 hover:bg-lime">
                      <MessageCircle size={17} aria-hidden="true" /> ابدأ المحادثة
                    </a>
                  ) : (
                    <p className="rounded-xl bg-amber-50 p-3 text-xs leading-6 text-amber-950">
                      أضف رقم واتساب حقيقي في <code dir="ltr">NEXT_PUBLIC_PLATFORM_WHATSAPP</code> لتفعيل الزر.
                    </p>
                  )}
                </div>
              </article>

              <Link href="/signup/" className="group rounded-3xl border border-line bg-white p-7 shadow-card transition hover:-translate-y-1 hover:border-brand/30 hover:shadow-soft">
                <span className="grid size-12 place-items-center rounded-2xl bg-brand-soft text-brand transition group-hover:bg-brand group-hover:text-white">
                  <UserPlus size={22} aria-hidden="true" />
                </span>
                <h2 className="mt-5 text-lg font-black text-ink">أنشئ حسابك</h2>
                <p className="mt-1.5 text-sm leading-7 text-muted">تابع خطوات تجهيز موقعك من لوحة تحكم خاصة بيك.</p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-extrabold text-brand">
                  ابدأ الآن <ArrowLeft size={16} className="transition group-hover:-translate-x-1" aria-hidden="true" />
                </span>
              </Link>

              <Link href="/demos/" className="group rounded-3xl border border-line bg-white p-7 shadow-card transition hover:-translate-y-1 hover:border-brand/30 hover:shadow-soft">
                <span className="grid size-12 place-items-center rounded-2xl bg-amber-50 text-amber-700 transition group-hover:bg-amber-500 group-hover:text-white">
                  <LayoutTemplate size={22} aria-hidden="true" />
                </span>
                <h2 className="mt-5 text-lg font-black text-ink">استكشف النماذج</h2>
                <p className="mt-1.5 text-sm leading-7 text-muted">شوف أمثلة حية قبل ما تقرر الشكل اللي يعجبك.</p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-extrabold text-brand">
                  تصفح النماذج <ArrowUpLeft size={16} className="transition group-hover:-translate-x-1 group-hover:-translate-y-1" aria-hidden="true" />
                </span>
              </Link>
            </div>

            {/* what to expect */}
            <aside className="rounded-3xl border border-line bg-white p-7 shadow-card sm:p-9">
              <span className="grid size-12 place-items-center rounded-2xl bg-brand-soft text-brand">
                <ShieldCheck size={23} aria-hidden="true" />
              </span>
              <h2 className="mt-5 text-xl font-black text-ink">طلبك يبدأ بمحادثة بسيطة</h2>
              <ol className="mt-6 space-y-5">
                {expectations.map(({ icon: Icon, title, text }, i) => (
                  <li key={title} className="flex gap-4">
                    <span className="relative grid size-10 shrink-0 place-items-center rounded-full bg-canvas text-brand">
                      <Icon size={18} aria-hidden="true" />
                      <span className="absolute -left-1 -top-1 grid size-5 place-items-center rounded-full bg-brand text-[10px] font-black text-white">{i + 1}</span>
                    </span>
                    <div>
                      <p className="font-extrabold text-ink">{title}</p>
                      <p className="mt-0.5 text-sm leading-6 text-muted">{text}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <p className="mt-7 rounded-2xl bg-canvas p-4 text-xs leading-6 text-muted">
                الدفع بيتم بالتحويل على الرقم <span dir="ltr" className="font-bold text-ink">{formatPaymentNumber()}</span> بعد ما نتفق على التفاصيل، وتبعتلنا صورة التحويل على واتساب. الأسعار المعروضة أسعار تأسيس مقترحة بالجنيه المصري.
              </p>
            </aside>
          </div>
        </section>
      </main>
    </MarketingShell>
  );
}
