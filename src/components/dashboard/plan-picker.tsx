"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { Check, CheckCircle2, Clock3, LoaderCircle, Sparkles } from "lucide-react";
import { choosePlan } from "@/app/actions/account";
import type { PricingPlan } from "@/types/pricing";
import { formatEGP } from "@/lib/format";
import { formatPaymentNumber } from "@/lib/payment";
import { createWhatsAppUrl, platformWhatsApp } from "@/lib/whatsapp";
import { PaymentCard } from "@/components/shared/payment-card";
import { ReceiptUpload } from "@/components/dashboard/receipt-upload";

type Latest = Record<string, { status: "pending" | "approved" | "rejected"; adminNote: string }>;

export function PlanPicker({ plans, current, userName, latest }: { plans: PricingPlan[]; current: string | null; userName: string; latest: Latest }) {
  const paymentRef = useRef<HTMLDivElement>(null);
  const [scrollToPayment, setScrollToPayment] = useState(false);
  const [showUploader, setShowUploader] = useState(false);
  const [selected, setSelected] = useState(current);
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [, start] = useTransition();

  const chosen = plans.find((p) => p.id === selected);
  const receiptUrl = createWhatsAppUrl(
    platformWhatsApp,
    chosen
      ? `مرحباً، أنا ${userName}. حوّلت ${formatEGP(chosen.price)} قيمة ${chosen.name} على الرقم ${formatPaymentNumber()}، ومرفق صورة التحويل.`
      : `مرحباً، أنا ${userName} وعايز أدفع قيمة باقة على محلّي.`,
  );

  // after choosing a plan, bring the payment steps into view (they're far below on phones)
  useEffect(() => {
    if (!scrollToPayment) return;
    paymentRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    setScrollToPayment(false);
  }, [scrollToPayment]);

  // open straight at the payment step when arriving from signup (#payment)
  useEffect(() => {
    if (window.location.hash === "#payment" && current) paymentRef.current?.scrollIntoView({ block: "start" });
  }, [current]);

  const status = chosen ? latest[chosen.id] : undefined;

  const pick = (id: string | null) => {
    setBusy(id ?? "none");
    start(async () => {
      const res = await choosePlan(id);
      if (res.ok) {
        setSelected(id);
        setShowUploader(false);
        if (id) setScrollToPayment(true);
      }
      setMessage(res.message ?? null);
      setBusy(null);
    });
  };

  return (
    <div>
      <div className="grid gap-5 lg:grid-cols-3">
        {plans.map((plan, i) => {
          const on = selected === plan.id;
          return (
            <article
              key={plan.id}
              style={{ animationDelay: `${i * 90}ms` }}
              className={`relative flex animate-fade-up flex-col overflow-hidden rounded-3xl border bg-white p-7 transition duration-300 ${
                on ? "border-brand shadow-soft ring-4 ring-brand/15" : "border-line shadow-card hover:-translate-y-1 hover:shadow-soft"
              }`}
            >
              {plan.featured && <div className="aurora-soft pointer-events-none absolute inset-0 opacity-70" aria-hidden="true" />}
              <div className="relative flex items-center justify-between">
                <h2 className="text-xl font-black text-ink">{plan.name}</h2>
                {on ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-brand px-3 py-1 text-xs font-extrabold text-white"><Check size={13} strokeWidth={3} aria-hidden="true" /> باقتك</span>
                ) : plan.featured ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-lime px-3 py-1 text-xs font-extrabold text-ink"><Sparkles size={13} aria-hidden="true" /> الأنسب</span>
                ) : null}
              </div>
              <p className="relative mt-2 text-sm text-muted">{plan.description}</p>
              <p className="relative mt-6">
                <span className="text-4xl font-black text-ink">{formatEGP(plan.price)}</span>
                {plan.period && <span className="mr-2 text-sm text-muted">{plan.period}</span>}
              </p>
              <ul className="relative mt-6 flex-1 space-y-3 border-t border-line pt-6">
                {plan.features.map((f) => (
                  <li key={f} className="flex gap-2.5 text-sm text-muted">
                    <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-brand-soft"><Check size={12} strokeWidth={3} className="text-brand" aria-hidden="true" /></span>
                    {f}
                  </li>
                ))}
              </ul>
              <button
                type="button"
                disabled={busy !== null}
                onClick={() => pick(on ? null : plan.id)}
                className={`relative mt-7 inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-sm font-bold transition disabled:opacity-60 ${
                  on ? "border border-line bg-white text-muted hover:text-rose-600" : "bg-brand text-white shadow-glow hover:bg-brand-dark"
                }`}
              >
                {busy === plan.id || (on && busy === "none") ? <LoaderCircle size={16} className="animate-spin" aria-hidden="true" /> : null}
                {on ? "إلغاء الاختيار" : "اختار الباقة دي"}
              </button>
            </article>
          );
        })}
      </div>

      {message && <p role="status" className="mt-5 text-center text-sm font-bold text-brand">{message}</p>}

      <div ref={paymentRef} id="payment" className="scroll-mt-28">
        {chosen && status?.status === "approved" ? (
          <div className="mt-8 flex animate-fade-up items-center gap-4 rounded-3xl border border-emerald-200 bg-emerald-50 p-6">
            <CheckCircle2 size={32} className="shrink-0 text-emerald-600" aria-hidden="true" />
            <div>
              <p className="text-lg font-black text-emerald-800">تم تأكيد دفع {chosen.name} ✓</p>
              <p className="mt-1 text-sm text-emerald-700">شكراً! بنجهز موقعك، وتقدر تكمّل بياناته من «موقعي».</p>
            </div>
          </div>
        ) : (
          <>
            <div className="mt-8">
              <PaymentCard
                planName={chosen ? `الباقة ${chosen.name.replace(/^الباقة\s*/, "")}` : undefined}
                amountText={chosen ? `${formatEGP(chosen.price)}${chosen.period ? ` ${chosen.period}` : ""}` : undefined}
                whatsappUrl={receiptUrl}
                uploadHere
              />
            </div>

            {chosen && status?.status === "pending" && !showUploader ? (
              <div className="mt-6 flex flex-col gap-4 rounded-3xl border border-amber-200 bg-amber-50 p-6 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                  <Clock3 size={26} className="mt-0.5 shrink-0 text-amber-600" aria-hidden="true" />
                  <div>
                    <p className="font-black text-amber-900">استلمنا إيصالك، وهو قيد المراجعة</p>
                    <p className="mt-1 text-sm text-amber-800">هنأكدلك أول ما نراجع التحويل. مش محتاج ترفعه تاني.</p>
                  </div>
                </div>
                <button type="button" onClick={() => setShowUploader(true)} className="shrink-0 rounded-xl border border-amber-300 bg-white px-4 py-2.5 text-sm font-bold text-amber-900 hover:bg-amber-100">
                  رفعت صورة غلط؟ ارفع تاني
                </button>
              </div>
            ) : (
              <div className="mt-6">
                {chosen && status?.status === "rejected" && (
                  <p role="alert" className="mb-4 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm font-bold text-rose-700">
                    الإيصال اللي فات اترفض{status.adminNote ? `: ${status.adminNote}` : ""}. ارفع صورة أوضح للتحويل.
                  </p>
                )}
                <ReceiptUpload
                  planId={chosen?.id ?? null}
                  planName={chosen ? `الباقة ${chosen.name.replace(/^الباقة\s*/, "")}` : undefined}
                  amountText={chosen ? formatEGP(chosen.price) : undefined}
                />
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
