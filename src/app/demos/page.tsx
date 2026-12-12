import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpLeft, Eye } from "lucide-react";
import { businesses } from "@/data/businesses";
import { MarketingShell } from "@/components/layout/marketing-shell";
import { CtaBanner } from "@/components/marketing/cta-banner";
import { Highlight, PageHero } from "@/components/marketing/page-hero";

export const metadata: Metadata = {
  title: "نماذج مواقع الأعمال",
  description: "تصفح نماذج توضيحية لمواقع أعمال محلية مختلفة على محلّي.",
};

export default function DemosPage() {
  return (
    <MarketingShell>
      <main>
        <PageHero
          crumb="نماذج الأعمال"
          eyebrow="نماذج محلّي"
          title={<>كل نشاط له <Highlight>طريقة عرض</Highlight> تناسبه</>}
          description="تصفح مواقع تجريبية مبنية من إعدادات مستقلة وقالب واحد قابل للتخصيص. كل البيانات المعروضة للتوضيح."
        />

        <section className="section-space !pt-4">
          <div className="container-shell grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {businesses.map((business, i) => (
              <Link
                key={business.id}
                href={`/business/${business.slug}/`}
                className="group animate-fade-up overflow-hidden rounded-3xl border border-line bg-white shadow-card transition duration-300 hover:-translate-y-1.5 hover:border-brand/30 hover:shadow-soft"
                style={{ animationDelay: `${i * 90}ms` }}
              >
                {/* browser frame */}
                <div className="flex items-center gap-1.5 border-b border-line bg-canvas px-4 py-2.5" aria-hidden="true">
                  <span className="size-2.5 rounded-full bg-rose-300" />
                  <span className="size-2.5 rounded-full bg-amber-300" />
                  <span className="size-2.5 rounded-full bg-emerald-300" />
                  <span className="mr-3 flex-1 truncate rounded-md bg-white px-3 py-1 text-[11px] text-muted" dir="ltr">
                    /business/{business.slug}
                  </span>
                </div>
                <div className="relative h-60 overflow-hidden bg-canvas">
                  <Image
                    src={business.coverImage}
                    alt={`صورة غلاف نموذج ${business.name}`}
                    fill
                    sizes="(max-width: 768px) 90vw, (max-width: 1024px) 45vw, 33vw"
                    className="object-cover transition duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/60 via-transparent to-transparent opacity-0 transition group-hover:opacity-100" />
                  <span className="absolute right-4 top-4 rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold text-ink shadow-sm backdrop-blur">بيانات تجريبية</span>
                  <span className="absolute bottom-4 left-1/2 inline-flex -translate-x-1/2 translate-y-3 items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-extrabold text-brand opacity-0 shadow-soft transition group-hover:translate-y-0 group-hover:opacity-100">
                    <Eye size={16} aria-hidden="true" /> معاينة الموقع
                  </span>
                </div>
                <div className="p-6">
                  <span className="rounded-full bg-brand-soft px-3 py-1 text-xs font-extrabold text-brand">{business.category}</span>
                  <h2 className="mt-3 text-xl font-black text-ink">{business.name}</h2>
                  <p className="mt-2 line-clamp-2 min-h-14 leading-7 text-muted">{business.description}</p>
                  <span className="mt-5 inline-flex items-center gap-2 text-sm font-extrabold text-brand">
                    شاهد الموقع
                    <ArrowUpLeft size={17} className="transition group-hover:-translate-x-1 group-hover:-translate-y-1" aria-hidden="true" />
                  </span>
                </div>
              </Link>
            ))}
          </div>

          <div className="container-shell mt-16">
            <CtaBanner
              eyebrow="عجبك شكل منهم؟"
              title="حابب تشوف نشاطك بالشكل ده؟"
              text="أنشئ حسابك، وبعدها نختار مع بعض التصميم والمحتوى المناسبين لشغلك."
            />
          </div>
        </section>
      </main>
    </MarketingShell>
  );
}
