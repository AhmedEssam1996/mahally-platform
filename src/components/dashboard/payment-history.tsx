import { CheckCircle2, Clock3, XCircle } from "lucide-react";
import type { PaymentRecord } from "@/lib/db";
import { pricingPlans } from "@/data/pricing/plans";
import { formatEGP } from "@/lib/format";

export const STATUS = {
  pending: { label: "قيد المراجعة", cls: "bg-amber-50 text-amber-700", icon: Clock3 },
  approved: { label: "تم التأكيد", cls: "bg-emerald-50 text-emerald-700", icon: CheckCircle2 },
  rejected: { label: "مرفوض", cls: "bg-rose-50 text-rose-700", icon: XCircle },
} as const;

export function formatDateTime(sqlite: string) {
  return new Intl.DateTimeFormat("ar-EG", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Cairo" }).format(
    new Date(sqlite.replace(" ", "T") + "Z"),
  );
}

export function PaymentHistory({ payments }: { payments: PaymentRecord[] }) {
  if (!payments.length) return null;
  return (
    <section className="rounded-3xl border border-line bg-white p-6 shadow-card sm:p-8">
      <h2 className="text-xl font-black text-ink">سجل المدفوعات</h2>
      <ul className="mt-5 divide-y divide-line">
        {payments.map((p) => {
          const s = STATUS[p.status];
          const Icon = s.icon;
          const plan = pricingPlans.find((x) => x.id === p.planId);
          return (
            <li key={p.id} className="flex flex-wrap items-center gap-4 py-4">
              <a href={`/api/receipts/${p.id}/`} target="_blank" rel="noreferrer" className="relative block size-16 shrink-0 overflow-hidden rounded-xl border border-line bg-canvas" title="عرض الإيصال">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/api/receipts/${p.id}/`} alt={`إيصال دفع ${plan?.name ?? ""}`} className="size-full object-cover" loading="lazy" />
              </a>
              <div className="min-w-0 flex-1">
                <p className="font-extrabold text-ink">{plan?.name ?? p.planId} · {formatEGP(p.amount)}</p>
                <p className="mt-0.5 text-xs text-muted">{formatDateTime(p.createdAt)}{p.note && <> · {p.note}</>}</p>
                {p.adminNote && <p className="mt-1 text-xs font-bold text-ink">ملاحظة: {p.adminNote}</p>}
              </div>
              <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-extrabold ${s.cls}`}>
                <Icon size={14} aria-hidden="true" /> {s.label}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
