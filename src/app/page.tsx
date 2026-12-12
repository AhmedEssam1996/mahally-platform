import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpLeft,
  BadgeCheck,
  BriefcaseBusiness,
  Check,
  ChevronDown,
  ClipboardList,
  MessageCircle,
  Rocket,
  Sparkles,
  MonitorSmartphone,
  Palette,
  Shirt,
  Sofa,
  Wrench,
} from "lucide-react";
import { SectionHeading } from "@/components/marketing/section-heading";
import { MarketingShell } from "@/components/layout/marketing-shell";
import { businesses } from "@/data/businesses";
import { PricingGrid } from "@/components/marketing/pricing-grid";
import { CtaBanner } from "@/components/marketing/cta-banner";
import { Reveal } from "@/components/shared/reveal";
import { formatPaymentNumber } from "@/lib/payment";

const categories = [
  { title: "ملابس وأزياء", icon: Shirt, color: "bg-rose-50 text-rose-700" },
  { title: "أثاث وديكور", icon: Sofa, color: "bg-amber-50 text-amber-800" },
  { title: "صيانة وخدمات", icon: Wrench, color: "bg-sky-50 text-sky-800" },
  { title: "مطاعم وكافيهات", icon: BriefcaseBusiness, color: "bg-emerald-50 text-emerald-800" },
];

const ticker = [
  { emoji: "👗", label: "محلات ملابس" },
  { emoji: "🛋️", label: "معارض أثاث" },
  { emoji: "🔧", label: "مراكز صيانة" },
  { emoji: "☕", label: "كافيهات" },
  { emoji: "🍰", label: "حلواني" },
  { emoji: "💇", label: "صالونات تجميل" },
  { emoji: "🛒", label: "سوبر ماركت" },
  { emoji: "📱", label: "محلات موبايلات" },
  { emoji: "🍕", label: "مطاعم" },
  { emoji: "🌸", label: "محلات ورد" },
];

const steps = [
  { number: "01", icon: ClipboardList, title: "احكي لنا عن نشاطك", text: "شاركنا اسم نشاطك والمنتجات أو الخدمات اللي بتحب تعرضها." },
  { number: "02", icon: Palette, title: "نجهز موقعك", text: "نرتب المحتوى ونصمم تجربة مريحة لعملائك على الموبايل." },
  { number: "03", icon: Rocket, title: "شارك رابطك", text: "موقعك يبقى جاهز للمشاركة واستقبال استفسارات واتساب." },
];

const features = [
  { icon: MonitorSmartphone, title: "مصمم للموبايل", text: "موقع سريع وواضح على الشاشات اللي بيستخدمها عملاؤك كل يوم." },
  { icon: MessageCircle, title: "تواصل مباشر", text: "حوّل اهتمام العميل إلى محادثة واتساب برسالة جاهزة عن المنتج." },
  { icon: Palette, title: "يعبر عن نشاطك", text: "ألوان ومحتوى مرتب يعكس هوية مشروعك بدل صفحة عامة مكررة." },
  { icon: BadgeCheck, title: "أسعار واضحة", text: "باقات معلنة من غير اشتراكات مخفية، والدفع بتحويل بسيط على رقم واحد." },
];

const faqs = [
  { question: "هل أحتاج إلى خبرة تقنية؟", answer: "لا. نرتب الموقع ونساعدك في تجهيز المحتوى، وتقدر تتواصل معنا لتحديثه لاحقاً." },
  { question: "هل أستطيع عرض منتجات وخدمات؟", answer: "نعم، نجهز أقساماً للمنتجات أو الخدمات، مع وصف وأسعار وصور حسب الباقة." },
  { question: "كيف تصلني استفسارات العملاء؟", answer: "أزرار واتساب تفتح محادثة برسالة جاهزة. تحتاج إلى تزويدنا برقم واتساب النشاط الحقيقي لتفعيلها." },
  { question: "هل الأسعار نهائية؟", answer: "الأسعار المعروضة قابلة للتعديل، وهي أسعار تأسيس مقترحة. نتفق على التفاصيل قبل بدء العمل." },
];

export default function HomePage() {
  return (
    <MarketingShell>
    <main>
      <section className="relative -mt-[76px] overflow-hidden bg-canvas pt-[76px]">
        <div className="bg-dots pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_75%)]" aria-hidden="true" />
        <div className="pointer-events-none absolute -right-40 -top-40 size-[520px] rounded-full bg-lime/40 blur-3xl" aria-hidden="true" />
        <div className="pointer-events-none absolute -bottom-48 -left-32 size-[460px] rounded-full bg-brand/10 blur-3xl" aria-hidden="true" />
        <div className="container-shell relative grid min-h-[640px] items-center gap-12 py-14 lg:grid-cols-[1.05fr_.95fr] lg:py-20">
          <div className="relative z-10 animate-fade-up">
            <span className="inline-flex items-center gap-2 rounded-full border border-brand/15 bg-white/80 px-4 py-2 text-sm font-bold text-brand shadow-card backdrop-blur">
              <Sparkles size={15} aria-hidden="true" />
              مساحة رقمية لمشروعك المحلي
            </span>
            <h1 className="mt-6 max-w-2xl text-4xl font-black leading-[1.3] tracking-tight text-ink sm:text-5xl xl:text-6xl">
              مشروعك يستاهل
              <span className="relative mx-2 inline-block">
                <span className="absolute inset-x-0 bottom-1 h-4 rounded-full bg-lime/80 sm:h-5" aria-hidden="true" />
                <span className="text-shimmer relative">مكان أونلاين</span>
              </span>
              يشبهه
            </h1>
            <p className="mt-6 max-w-xl text-base leading-8 text-muted sm:text-lg">
              محلّي يساعد المشروعات الصغيرة في مصر يكون لها موقع احترافي للموبايل،
              تعرض فيه شغلك وتستقبل استفسارات العملاء على واتساب.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/signup/" className="button-primary">
                أنشئ موقع نشاطك <ArrowLeft size={17} aria-hidden="true" />
              </Link>
              <Link href="/demos/" className="button-secondary">
                شاهد نماذج حية
              </Link>
            </div>
            <div className="mt-9 flex flex-wrap gap-x-6 gap-y-3 text-sm font-semibold text-muted">
              <span className="flex items-center gap-2"><span className="grid size-5 place-items-center rounded-full bg-brand-soft"><Check className="text-brand" size={12} strokeWidth={3} /></span> بالعربي بالكامل</span>
              <span className="flex items-center gap-2"><span className="grid size-5 place-items-center rounded-full bg-brand-soft"><Check className="text-brand" size={12} strokeWidth={3} /></span> مناسب للموبايل</span>
              <span className="flex items-center gap-2"><span className="grid size-5 place-items-center rounded-full bg-brand-soft"><Check className="text-brand" size={12} strokeWidth={3} /></span> تواصل عبر واتساب</span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[540px] animate-fade-up [animation-delay:150ms]">
            <div className="absolute -left-5 -top-5 size-28 rounded-full bg-lime/60 blur-2xl" />
            <div className="relative overflow-hidden rounded-[32px] border-[10px] border-white bg-white shadow-soft ring-1 ring-line">
              <div className="flex items-center gap-1.5 px-2 pb-2.5 pt-1" aria-hidden="true">
                <span className="size-2.5 rounded-full bg-rose-300" />
                <span className="size-2.5 rounded-full bg-amber-300" />
                <span className="size-2.5 rounded-full bg-emerald-300" />
                <span className="mr-3 flex-1 truncate rounded-md bg-canvas px-3 py-1 text-[11px] text-muted" dir="ltr">/business/clothing-store</span>
              </div>
              <div className="relative h-[310px] overflow-hidden rounded-[22px] sm:h-[390px]">
                <Image
                  src="https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1200&q=85"
                  alt="واجهة متجر أناقة ستور التجريبية"
                  fill
                  priority
                  sizes="(max-width: 768px) 90vw, 45vw"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                <div className="absolute bottom-5 right-5 left-5 rounded-2xl border border-white/40 bg-white/90 p-4 backdrop-blur">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-bold text-brand">نموذج تجريبي</p>
                      <p className="mt-1 text-lg font-extrabold text-ink">أناقة ستور</p>
                    </div>
                    <span className="grid size-11 place-items-center rounded-xl bg-brand text-white"><Shirt size={21} /></span>
                  </div>
                  <div className="mt-4 flex gap-2">
                    <span className="h-2 flex-1 rounded-full bg-brand/20" />
                    <span className="h-2 w-14 rounded-full bg-lime" />
                    <span className="h-2 w-10 rounded-full bg-brand/10" />
                  </div>
                </div>
              </div>
            </div>
            <div className="absolute -right-6 top-8 hidden animate-float items-center gap-3 rounded-2xl border border-line bg-white/95 p-4 shadow-soft backdrop-blur sm:flex">
              <span className="grid size-10 place-items-center rounded-xl bg-emerald-50 text-brand"><MessageCircle size={20} /></span>
              <div>
                <p className="text-xs text-muted">تواصل بسيط</p>
                <p className="text-sm font-extrabold text-ink">مباشرة على واتساب</p>
              </div>
            </div>
            <div className="absolute -bottom-5 -left-6 hidden animate-float-slow items-center gap-3 rounded-2xl border border-line bg-white/95 p-4 shadow-soft backdrop-blur sm:flex">
              <span className="grid size-10 place-items-center rounded-xl bg-amber-50 text-amber-700"><BadgeCheck size={20} /></span>
              <div>
                <p className="text-xs text-muted">مصمم لأصحاب الأعمال</p>
                <p className="text-sm font-extrabold text-ink">ببساطة ومن غير تعقيد</p>
              </div>
            </div>
          </div>
        </div>
      </section>


      <div className="relative overflow-hidden border-y border-line bg-white py-5" aria-hidden="true">
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-24 bg-gradient-to-l from-white to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24 bg-gradient-to-r from-white to-transparent" />
        <div className="marquee gap-4">
          {[...ticker, ...ticker, ...ticker, ...ticker].map((t, i) => (
            <span key={i} className="flex shrink-0 items-center gap-2.5 rounded-full border border-line bg-canvas px-5 py-2.5 text-sm font-extrabold text-ink">
              <span className="text-lg">{t.emoji}</span> {t.label}
            </span>
          ))}
        </div>
      </div>

      <section id="how-it-works" className="section-space scroll-mt-24">
        <div className="container-shell">
          <SectionHeading eyebrow="بخطوات بسيطة" title="من فكرة مشروعك إلى موقع جاهز" description="مش لازم تكون خبير تقنية. بنمشي معاك في خطوات واضحة لحد ما يبقى لنشاطك رابط تقدر تشاركه." centered />
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {steps.map(({ number, icon: Icon, title, text }) => (
              <Reveal key={number} delay={Number(number) * 90} as="article" className="group relative overflow-hidden rounded-3xl border border-line bg-white p-6 shadow-card transition hover:-translate-y-1 hover:border-brand/30 hover:shadow-soft sm:p-8">
                <span className="pointer-events-none absolute -left-2 -top-6 text-[110px] font-black leading-none text-canvas transition group-hover:text-brand-soft" aria-hidden="true">{number}</span>
                <span className="relative grid size-14 place-items-center rounded-2xl bg-brand text-white shadow-glow"><Icon size={24} aria-hidden="true" /></span>
                <h3 className="relative mt-6 text-xl font-extrabold text-ink">{title}</h3>
                <p className="relative mt-3 leading-7 text-muted">{text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section-space bg-canvas">
        <div className="container-shell">
          <SectionHeading eyebrow="لماذا محلّي؟" title="كل اللي يحتاجه نشاطك عشان يظهر بشكل أفضل" description="حضور رقمي مرتب يساعد العميل يعرفك، يشوف منتجاتك، وياخد خطوة التواصل بسهولة." />
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {features.map(({ icon: Icon, title, text }, i) => (
              <Reveal key={title} delay={i * 80} as="article" className="group rounded-3xl border border-line/80 bg-white p-6 shadow-card transition hover:-translate-y-1 hover:shadow-soft">
                <span className="grid size-12 place-items-center rounded-2xl bg-brand-soft text-brand transition group-hover:bg-brand group-hover:text-white"><Icon size={22} aria-hidden="true" /></span>
                <h3 className="mt-5 font-extrabold text-ink">{title}</h3>
                <p className="mt-2 text-sm leading-7 text-muted">{text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section-space">
        <div className="container-shell">
          <div className="flex flex-wrap items-end justify-between gap-5">
            <SectionHeading eyebrow="لكل نشاط حكايته" title="موقع مناسب لطبيعة شغلك" description="واجهة قابلة للتخصيص حسب نشاطك، من أول صورة الغلاف لحد طريقة عرض الخدمات." />
            <Link href="/demos/" className="mb-1 inline-flex items-center gap-2 text-sm font-bold text-brand">كل النماذج <ArrowUpLeft size={17} /></Link>
          </div>
          <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {categories.map(({ title, icon: Icon, color }) => (
              <div key={title} className="flex items-center gap-4 rounded-2xl border border-line bg-white p-5 shadow-card transition hover:-translate-y-0.5 hover:border-brand/30">
                <span className={`grid size-12 place-items-center rounded-xl ${color}`}><Icon size={22} /></span>
                <span className="font-extrabold text-ink">{title}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-space relative overflow-hidden bg-ink text-white">
        <div className="aurora pointer-events-none absolute inset-0 opacity-50" aria-hidden="true" />
        <div className="bg-dots-light pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="pointer-events-none absolute -right-32 top-0 size-96 rounded-full bg-brand/40 blur-3xl" aria-hidden="true" />
        <div className="container-shell relative">
          <div className="flex flex-wrap items-end justify-between gap-5">
            <SectionHeading eyebrow="شوف بنفسك" title="نماذج مواقع من محلّي" description="أمثلة توضيحية توضح كيف يمكن أن يظهر موقع نشاطك. البيانات داخلها تجريبية." dark />
            <Link href="/demos/" className="mb-1 inline-flex items-center gap-2 text-sm font-bold text-lime">تصفح كل النماذج <ArrowUpLeft size={17} /></Link>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {businesses.map((business, i) => (
              <Reveal key={business.id} delay={i * 100}>
              <Link href={`/business/${business.slug}/`} className="group block overflow-hidden rounded-3xl border border-white/10 bg-white/5 backdrop-blur transition hover:-translate-y-1 hover:border-lime/30 hover:bg-white/10">
                <div className="relative h-52 overflow-hidden">
                  <Image src={business.coverImage} alt={`واجهة ${business.name}`} fill sizes="(max-width: 768px) 90vw, 30vw" className="object-cover transition duration-500 group-hover:scale-105" />
                  <span className="absolute right-4 top-4 rounded-full bg-white px-3 py-1 text-xs font-bold text-ink">نموذج تجريبي</span>
                </div>
                <div className="flex items-center justify-between p-5">
                  <div>
                    <h3 className="font-extrabold">{business.name}</h3>
                    <p className="mt-1 text-sm text-white/60">{business.category}</p>
                  </div>
                  <ArrowUpLeft className="text-lime transition group-hover:-translate-x-1 group-hover:-translate-y-1" size={20} />
                </div>
              </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section-space bg-canvas">
        <div className="container-shell">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-5">
            <SectionHeading eyebrow="أسعار واضحة" title="اختار البداية المناسبة لنشاطك" description="باقات تأسيس وصيانة بأسعار مقترحة بالجنيه المصري، والتفاصيل النهائية نتفق عليها قبل التنفيذ." />
            <Link href="/pricing/" className="mb-1 inline-flex items-center gap-2 text-sm font-bold text-brand">تفاصيل الباقات <ArrowUpLeft size={17} /></Link>
          </div>
          <Reveal><PricingGrid /></Reveal>
          <p className="mt-5 text-center text-xs text-muted">الأسعار استرشادية وقابلة للتعديل. الدفع بالتحويل على الرقم <span dir="ltr" className="font-bold text-ink">{formatPaymentNumber()}</span>.</p>
        </div>
      </section>

      <section className="section-space">
        <div className="container-shell grid gap-10 lg:grid-cols-[.8fr_1.2fr]">
          <div>
            <SectionHeading eyebrow="إجابات سريعة" title="أسئلة بتتكرر" description="لو عندك سؤال تاني عن موقع نشاطك، ابعتلنا تفاصيله." />
            <Link href="/contact/" className="button-secondary mt-6">اسألنا عن مشروعك <ArrowLeft size={16} /></Link>
          </div>
          <div className="divide-y divide-line border-y border-line">
            {faqs.map((faq) => (
              <details key={faq.question} className="group py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-extrabold text-ink">
                  {faq.question}
                  <ChevronDown size={18} className="shrink-0 text-brand transition group-open:rotate-180" />
                </summary>
                <p className="mt-3 max-w-2xl text-sm leading-7 text-muted">{faq.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section id="contact" className="pb-16">
        <div className="container-shell">
          <CtaBanner
            title="جاهز تخلي مشروعك أقرب لعملائك؟"
            text="أنشئ حسابك في أقل من دقيقة، وتابع تجهيز موقعك خطوة بخطوة من لوحة التحكم."
          />
        </div>
      </section>
    </main>
    </MarketingShell>
  );
}
