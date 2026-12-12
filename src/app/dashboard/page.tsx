import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowUpLeft,
  Check,
  CircleDashed,
  ExternalLink,
  Globe,
  Package,
  PartyPopper,
  PenSquare,
  Sparkles,
} from "lucide-react";
import { pricingPlans } from "@/data/pricing/plans";
import { formatEGP } from "@/lib/format";
import { formatPaymentNumber } from "@/lib/payment";
import { getCurrentUser } from "@/lib/session";
import { siteCompleteness, themeOf } from "@/lib/site-data";
import { loadSiteForUser } from "@/lib/sites";
import { listPaymentsForUser } from "@/lib/db";
import { isAdminEmail } from "@/lib/admin";
import { AdminOverview } from "@/components/dashboard/admin-overview";

export const metadata: Metadata = { title: "لوحة التحكم", robots: { index: false } };

export default async function DashboardPage({ searchParams }: { searchParams: Promise<{ welcome?: string }> }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login/?next=/dashboard/");
  const { welcome } = await searchParams;
  if (isAdminEmail(user.email)) return <AdminOverview name={user.name} adminEmail={user.email} />;

  const site = await loadSiteForUser(user.id);
  const plan = pricingPlans.find((p) => p.id === user.planId);
  const payments = await listPaymentsForUser(user.id);
  const paid = payments.some((p) => p.status === "approved" && p.planId === user.planId);
  const lastPayment = payments.find((p) => p.planId === user.planId);
  const paymentText = paid
    ? "تم تأكيد الدفع ✓"
    : lastPayment?.status === "pending"
      ? "إثبات الدفع قيد المراجعة."
      : lastPayment?.status === "rejected"
        ? `الإيصال اترفض${lastPayment.adminNote ? `: ${lastPayment.adminNote}` : ""}. ارفع صورة تانية.`
        : "حوّل قيمة الباقة وارفع صورة التحويل.";
  const completeness = siteCompleteness(site?.data ?? null);
  const firstName = user.name.split(/\s+/)[0];

  const steps = [
    { title: "إنشاء الحساب", text: "حسابك جاهز على محلّي.", done: true },
    { title: "اختيار الباقة", text: plan ? `اخترت ${plan.name} — الدفع بالتحويل على \u2066${formatPaymentNumber()}\u2069.` : "اختار الباقة اللي تناسب نشاطك.", done: Boolean(plan), href: "/dashboard/plan/", cta: "اختار باقة" },
    { title: "تأكيد الدفع", text: plan ? paymentText : "بعد اختيار الباقة.", done: paid, href: plan && lastPayment?.status !== "pending" ? "/dashboard/plan/" : undefined, cta: "ارفع الإيصال" },
    { title: "بناء موقعك", text: site ? `${completeness.done} من ${completeness.total} أساسيات مكتملة.` : "اكتب بيانات نشاطك ومنتجاتك.", done: completeness.ready, href: "/dashboard/site/", cta: site ? "كمّل البيانات" : "ابدأ البناء" },
    { title: "نشر موقعك", text: site?.published ? "موقعك منشور ومتاح للعملاء." : "انشره بضغطة واحدة لما يجهز.", done: Boolean(site?.published), href: "/dashboard/site/", cta: "انشر" },
  ];
  const doneCount = steps.filter((s) => s.done).length;
  const progress = Math.round((doneCount / steps.length) * 100);
  const nextStep = steps.find((s) => !s.done);
  const theme = themeOf(site?.data.themeId ?? "emerald");

  return (
    <div className="space-y-6">
      {welcome && (
        <div role="status" className="flex animate-fade-up items-center gap-3 rounded-2xl border border-brand/20 bg-brand-soft p-4 text-sm font-bold text-brand">
          <PartyPopper size={20} aria-hidden="true" /> تم إنشاء حسابك بنجاح. أهلاً بيك في محلّي!
        </div>
      )}

      {/* hero */}
      <section className="relative animate-fade-up overflow-hidden rounded-[32px] bg-ink p-7 text-white shadow-soft sm:p-10">
        <div className="aurora pointer-events-none absolute inset-0 opacity-90" aria-hidden="true" />
        <div className="bg-dots-light pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="relative grid gap-8 md:grid-cols-[1fr_auto] md:items-center">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-lime backdrop-blur">
              <Sparkles size={13} aria-hidden="true" /> نظرة عامة
            </p>
            <h1 className="mt-4 text-3xl font-black sm:text-5xl">أهلاً، {firstName} 👋</h1>
            <p className="mt-3 max-w-lg leading-7 text-white/75">
              {nextStep ? <>الخطوة الجاية: <strong className="text-white">{nextStep.title}</strong>.</> : "كل الخطوات مكتملة. موقعك شغال!"}
            </p>
            {nextStep?.href && (
              <Link href={nextStep.href} className="mt-6 inline-flex items-center gap-2 rounded-xl bg-lime px-5 py-3 text-sm font-extrabold text-ink shadow-lg transition hover:-translate-y-0.5 hover:bg-white">
                {nextStep.cta} <ArrowUpLeft size={16} aria-hidden="true" />
              </Link>
            )}
          </div>
          {/* progress ring */}
          <div className="relative mx-auto grid size-40 place-items-center">
            <svg viewBox="0 0 120 120" className="absolute inset-0 -rotate-90" aria-hidden="true">
              <circle cx="60" cy="60" r="52" fill="none" stroke="rgba(255,255,255,.12)" strokeWidth="10" />
              <circle cx="60" cy="60" r="52" fill="none" stroke="#d9efaa" strokeWidth="10" strokeLinecap="round"
                strokeDasharray={`${(progress / 100) * 326.7} 326.7`} className="transition-all duration-1000" />
            </svg>
            <div className="text-center">
              <p className="text-4xl font-black text-lime">{progress}%</p>
              <p className="text-xs text-white/60">{doneCount} من {steps.length} خطوات</p>
            </div>
          </div>
        </div>
      </section>

      {/* stat cards */}
      <section className="grid gap-4 sm:grid-cols-3">
        <article className="animate-fade-up rounded-3xl border border-line bg-white p-6 shadow-card [animation-delay:80ms]">
          <div className="flex items-center justify-between">
            <span className={`grid size-11 place-items-center rounded-2xl ${site?.published ? "bg-emerald-50 text-emerald-600" : "bg-amber-50 text-amber-700"}`}><Globe size={21} aria-hidden="true" /></span>
            <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-extrabold ${site?.published ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>
              <span className={`size-1.5 rounded-full ${site?.published ? "animate-pulse bg-emerald-500" : "bg-amber-500"}`} />
              {site?.published ? "منشور" : site ? "مسودة" : "لم يُنشأ"}
            </span>
          </div>
          <p className="mt-5 text-sm text-muted">حالة الموقع</p>
          {site ? (
            <a href={`/business/${site.slug}/`} target="_blank" rel="noreferrer" className="mt-1 flex items-center gap-1.5 truncate text-lg font-extrabold text-ink hover:text-brand" dir="ltr">
              /business/{site.slug} <ExternalLink size={15} aria-hidden="true" />
            </a>
          ) : (
            <p className="mt-1 text-lg font-extrabold text-ink">ابدأ بناء موقعك</p>
          )}
        </article>
        <article className="animate-fade-up rounded-3xl border border-line bg-white p-6 shadow-card [animation-delay:160ms]">
          <div className="flex items-center justify-between">
            <span className="grid size-11 place-items-center rounded-2xl bg-sky-50 text-sky-700"><Package size={21} aria-hidden="true" /></span>
            <Link href="/dashboard/plan/" className="inline-flex items-center gap-1 text-xs font-extrabold text-brand hover:underline">
              {plan ? "تغيير" : "اختار باقة"} <ArrowUpLeft size={14} aria-hidden="true" />
            </Link>
          </div>
          <p className="mt-5 text-sm text-muted">الباقة</p>
          <p className="mt-1 text-lg font-extrabold text-ink">
            {plan ? <>{plan.name} <span className="text-sm font-bold text-muted">· {formatEGP(plan.price)}</span></> : "لم تُختر بعد"}
          </p>
          {plan && (
            <p className={`mt-2 inline-flex rounded-full px-2.5 py-1 text-xs font-extrabold ${paid ? "bg-emerald-50 text-emerald-700" : lastPayment?.status === "pending" ? "bg-amber-50 text-amber-700" : "bg-rose-50 text-rose-700"}`}>
              {paid ? "مدفوعة" : lastPayment?.status === "pending" ? "الدفع قيد المراجعة" : "في انتظار الدفع"}
            </p>
          )}
        </article>
        <article className="animate-fade-up rounded-3xl border border-line bg-white p-6 shadow-card [animation-delay:240ms]">
          <div className="flex items-center justify-between">
            <span className="grid size-11 place-items-center rounded-2xl bg-brand-soft text-brand"><PenSquare size={21} aria-hidden="true" /></span>
            <span className="text-xs font-extrabold text-muted">{completeness.done}/{completeness.total}</span>
          </div>
          <p className="mt-5 text-sm text-muted">اكتمال المحتوى</p>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-canvas">
            <div className="h-full rounded-full bg-gradient-to-l from-brand to-emerald-400 transition-all duration-700" style={{ width: `${(completeness.done / completeness.total) * 100}%` }} />
          </div>
          <p className="mt-2 text-xs text-muted">
            {site ? `${site.data.products.length} منتج · ${site.data.services.length} خدمة` : "لسه ما فيش محتوى"}
          </p>
        </article>
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        {/* steps */}
        <section className="rounded-3xl border border-line bg-white p-6 shadow-card sm:p-8">
          <h2 className="text-xl font-black text-ink">خطوات تجهيز موقعك</h2>
          <ol className="mt-6">
            {steps.map((step, i) => (
              <li key={step.title} className="relative flex gap-4 pb-7 last:pb-0">
                {i < steps.length - 1 && (
                  <span className={`absolute right-[19px] top-11 h-[calc(100%-44px)] w-0.5 rounded-full ${step.done ? "bg-brand" : "bg-line"}`} aria-hidden="true" />
                )}
                <span className={`relative grid size-10 shrink-0 place-items-center rounded-full ${step.done ? "bg-brand text-white shadow-glow" : "border-2 border-dashed border-line bg-white text-muted"}`}>
                  {step.done ? <Check size={18} strokeWidth={3} aria-hidden="true" /> : <CircleDashed size={18} aria-hidden="true" />}
                </span>
                <div className="flex flex-1 flex-wrap items-center justify-between gap-3 pt-1.5">
                  <div>
                    <p className={`font-extrabold ${step.done ? "text-brand" : "text-ink"}`}>
                      {step.title}{step.done && <span className="sr-only"> (مكتملة)</span>}
                    </p>
                    <p className="mt-0.5 text-sm text-muted">{step.text}</p>
                  </div>
                  {!step.done && step.href && (
                    <Link href={step.href} className="button-secondary !px-4 !py-2 !text-xs">{step.cta}</Link>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* site preview card */}
        <section className="overflow-hidden rounded-3xl border border-line bg-white shadow-card">
          <div className="flex items-center gap-1.5 border-b border-line bg-canvas px-4 py-2.5" aria-hidden="true">
            <span className="size-2.5 rounded-full bg-rose-300" /><span className="size-2.5 rounded-full bg-amber-300" /><span className="size-2.5 rounded-full bg-emerald-300" />
            <span className="mr-3 flex-1 truncate rounded-md bg-white px-3 py-1 text-[11px] text-muted" dir="ltr">/business/{site?.slug ?? "your-shop"}</span>
          </div>
          <div className="relative h-44">
            {site?.data.coverImage ? (
              <Image src={site.data.coverImage} alt="" fill sizes="400px" className="object-cover" />
            ) : (
              <div className="absolute inset-0 bg-gradient-to-br from-brand-soft to-lime/40" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
            <div className="absolute bottom-4 right-4 left-4 text-white">
              <span className="rounded-full px-2.5 py-1 text-[11px] font-bold" style={{ backgroundColor: theme.primary }}>{site?.data.category || "نشاطك"}</span>
              <p className="mt-2 text-xl font-black">{site?.data.name || user.businessName || "اسم نشاطك"}</p>
            </div>
          </div>
          <div className="p-6">
            <p className="line-clamp-2 text-sm leading-6 text-muted">{site?.data.description || "هنا هيظهر وصف نشاطك اللي بيشوفه العملاء أول ما يفتحوا الموقع."}</p>
            <div className="mt-5 flex gap-2">
              <Link href="/dashboard/site/" className="button-primary flex-1 !py-3"><PenSquare size={16} aria-hidden="true" /> {site ? "تعديل" : "ابدأ"}</Link>
              {site && (
                <a href={`/business/${site.slug}/`} target="_blank" rel="noreferrer" className="button-secondary !py-3"><ExternalLink size={16} aria-hidden="true" /> معاينة</a>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
