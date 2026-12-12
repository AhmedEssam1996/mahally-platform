import type { Metadata } from "next";
import { CreditCard, FileCheck2, MessageCircle, ReceiptText } from "lucide-react";
import { MarketingShell } from "@/components/layout/marketing-shell";
import { CtaBanner } from "@/components/marketing/cta-banner";
import { Highlight, PageHero } from "@/components/marketing/page-hero";
import { PricingGrid } from "@/components/marketing/pricing-grid";
import { PaymentCard } from "@/components/shared/payment-card";
import { formatPaymentNumber } from "@/lib/payment";
import { createWhatsAppUrl, platformWhatsApp } from "@/lib/whatsapp";

export const metadata: Metadata = {
  title: "الباقات والأسعار",
  description: "باقات تأسيس المواقع وتحديث المحتوى للمشروعات المحلية بالجنيه المصري.",
};

const notes = [
  { icon: ReceiptText, title: "بالجنيه المصري", text: "أسعار مبدئية قابلة للتعديل حسب احتياجك." },
  { icon: FileCheck2, title: "اتفاق واضح", text: "نتفق على المحتوى والموعد قبل بدء التنفيذ." },
  { icon: CreditCard, title: "الدفع بالتحويل", text: `حوّل على الرقم \u2066${formatPaymentNumber()}\u2069 وابعت الإيصال على واتساب.` },
  { icon: MessageCircle, title: "واتساب حقيقي", text: "التفعيل يحتاج رقم نشاط حقيقي بصيغة دولية." },
];

export default function PricingPage() {
  return (
    <MarketingShell>
      <main className="bg-canvas">
        <PageHero
          crumb="الأسعار"
          eyebrow="أسعار مرنة وواضحة"
          title={<>ابدأ بحجم <Highlight>يناسب احتياجك</Highlight></>}
          description="اختار تأسيس موقع جديد أو تحديث محتواك باستمرار. من غير اشتراكات مخفية ولا مفاجآت."
        />
        <section className="pb-20">
          <div className="container-shell">
            <PricingGrid />

            <div className="mt-10">
              <PaymentCard whatsappUrl={createWhatsAppUrl(platformWhatsApp, `مرحباً، حوّلت قيمة باقة على الرقم ${formatPaymentNumber()} ومرفق صورة التحويل.`)} />
            </div>

            <div className="mt-14">
              <h2 className="text-center text-2xl font-black text-ink">ملاحظات قبل ما تبدأ</h2>
              <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {notes.map(({ icon: Icon, title, text }) => (
                  <article key={title} className="rounded-3xl border border-line bg-white p-6 shadow-card">
                    <span className="grid size-11 place-items-center rounded-2xl bg-brand-soft text-brand">
                      <Icon size={20} aria-hidden="true" />
                    </span>
                    <h3 className="mt-4 font-extrabold text-ink">{title}</h3>
                    <p className="mt-1.5 text-sm leading-6 text-muted">{text}</p>
                  </article>
                ))}
              </div>
            </div>

            <div className="mt-16">
              <CtaBanner
                eyebrow="محتار تختار إيه؟"
                title="قولنا عن نشاطك ونرشحلك الباقة"
                text="أنشئ حسابك وتابع خطوات تجهيز موقعك من لوحة التحكم."
              />
            </div>
          </div>
        </section>
      </main>
    </MarketingShell>
  );
}
