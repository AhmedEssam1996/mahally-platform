"use client";

import { useRef, useState } from "react";
import { Check, Copy, MessageCircle, Smartphone, Wallet } from "lucide-react";
import { formatPaymentNumber, localPaymentNumber } from "@/lib/payment";

interface PaymentCardProps {
  amountText?: string;
  planName?: string;
  whatsappUrl?: string;
  compact?: boolean;
  /** true inside the dashboard, where the receipt is uploaded right below */
  uploadHere?: boolean;
}

export function PaymentCard({ amountText, planName, whatsappUrl, compact = false, uploadHere = false }: PaymentCardProps) {
  const [copied, setCopied] = useState<"yes" | "manual" | null>(null);
  const local = localPaymentNumber();
  const numberRef = useRef<HTMLParagraphElement>(null);

  async function copy() {
    let ok = false;
    try {
      await navigator.clipboard.writeText(local);
      ok = true;
    } catch {
      // older phones / non-https pages: fall back to the classic copy command
      const ta = document.createElement("textarea");
      ta.value = local;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        ok = document.execCommand("copy");
      } catch {
        ok = false;
      }
      ta.remove();
    }
    if (!ok && numberRef.current) {
      // last resort: select the number so a long-press copies it
      const range = document.createRange();
      range.selectNodeContents(numberRef.current);
      const sel = window.getSelection();
      sel?.removeAllRanges();
      sel?.addRange(range);
    }
    setCopied(ok ? "yes" : "manual");
    setTimeout(() => setCopied(null), 3000);
  }

  const steps = [
    `حوّل ${amountText ? `${amountText} قيمة ${planName ?? "الباقة"}` : "قيمة الباقة"} على الرقم ده.`,
    uploadHere ? "ارفع صورة التحويل في الخانة اللي تحت." : "ارفع صورة التحويل من لوحة التحكم (أو ابعتها على واتساب).",
    "نأكد الاستلام ونبدأ في موقعك.",
  ];

  return (
    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand to-brand-dark p-6 text-white shadow-soft sm:p-8">
      <div className="bg-dots-light pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="pointer-events-none absolute -left-16 -top-16 size-56 rounded-full bg-lime/20 blur-3xl" aria-hidden="true" />
      <div className={`relative grid gap-7 ${compact ? "" : "md:grid-cols-[1fr_auto] md:items-center"}`}>
        <div>
          <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-extrabold text-lime">
            <Wallet size={14} aria-hidden="true" /> طريقة الدفع
          </p>
          <h3 className="mt-3 text-2xl font-black">الدفع بالتحويل على رقم واحد</h3>
          <ol className="mt-4 space-y-2">
            {steps.map((s, i) => (
              <li key={s} className="flex items-start gap-3 text-sm leading-6 text-white/80">
                <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-lime text-[11px] font-black text-ink">{i + 1}</span>
                {s}
              </li>
            ))}
          </ol>
        </div>

        <div className="rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur md:min-w-[290px]">
          <p className="flex items-center gap-2 text-xs font-bold text-white/65">
            <Smartphone size={14} aria-hidden="true" /> رقم التحويل
          </p>
          <p ref={numberRef} className="mt-2 select-all text-2xl font-black tracking-wide sm:text-3xl" dir="ltr">{formatPaymentNumber()}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={copy}
              className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-extrabold text-brand transition hover:bg-lime"
            >
              {copied === "yes" ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
              {copied === "yes" ? "تم النسخ" : "انسخ الرقم"}
            </button>
            {whatsappUrl && !uploadHere && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 px-4 py-2.5 text-sm font-extrabold transition hover:bg-white/10"
              >
                <MessageCircle size={16} aria-hidden="true" /> ابعت إيصال التحويل
              </a>
            )}
          </div>
          <p aria-live="polite" className="mt-2 min-h-4 text-xs font-bold text-lime">
            {copied === "yes" ? `تم نسخ ${local}` : copied === "manual" ? "حددنا الرقم — اضغط عليه مطولاً واختار نسخ." : ""}
          </p>
        </div>
      </div>
    </div>
  );
}
