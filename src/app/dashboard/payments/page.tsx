import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Check, ExternalLink, Inbox, X } from "lucide-react";
import { approvePayment, rejectPayment } from "@/app/actions/payments";
import { formatDateTime, STATUS } from "@/components/dashboard/payment-history";
import { pricingPlans } from "@/data/pricing/plans";
import { isAdminEmail } from "@/lib/admin";
import { listAllPayments, type PaymentStatus } from "@/lib/db";
import { formatEGP } from "@/lib/format";
import { formatPaymentNumber } from "@/lib/payment";
import { getCurrentUser } from "@/lib/session";

export const metadata: Metadata = { title: "مراجعة المدفوعات", robots: { index: false } };

const FILTERS: { id: PaymentStatus | "all"; label: string }[] = [
  { id: "pending", label: "قيد المراجعة" },
  { id: "approved", label: "مؤكدة" },
  { id: "rejected", label: "مرفوضة" },
  { id: "all", label: "الكل" },
];

export default async function PaymentsAdminPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const user = await getCurrentUser();
  if (!user || !isAdminEmail(user.email)) notFound();

  const { status = "pending" } = await searchParams;
  const filter = FILTERS.find((f) => f.id === status)?.id ?? "pending";
  const payments = await listAllPayments(filter === "all" ? undefined : filter);

  return (
    <div>
      <p className="text-sm font-bold text-brand">للمدير فقط</p>
      <h1 className="mt-1 text-3xl font-black text-ink">مراجعة المدفوعات</h1>
      <p className="mt-2 text-sm text-muted">
        قارن كل إيصال بالتحويلات اللي وصلت على <span dir="ltr" className="font-bold text-ink">{formatPaymentNumber()}</span> قبل ما تأكده.
      </p>

      <nav className="mt-6 flex gap-1.5 overflow-x-auto rounded-2xl border border-line bg-white p-1.5 shadow-card" aria-label="تصفية">
        {FILTERS.map((f) => (
          <Link
            key={f.id}
            href={`/dashboard/payments/?status=${f.id}`}
            aria-current={filter === f.id ? "page" : undefined}
            className={`shrink-0 rounded-xl px-4 py-2.5 text-sm font-bold transition ${filter === f.id ? "bg-ink text-white" : "text-muted hover:bg-canvas"}`}
          >
            {f.label}
          </Link>
        ))}
      </nav>

      {payments.length === 0 ? (
        <div className="mt-6 rounded-3xl border-2 border-dashed border-line bg-white p-14 text-center">
          <Inbox size={40} className="mx-auto text-brand/40" aria-hidden="true" />
          <p className="mt-3 font-extrabold text-ink">مفيش إيصالات هنا</p>
        </div>
      ) : (
        <div className="mt-6 grid gap-5 md:grid-cols-2">
          {payments.map((p) => {
            const s = STATUS[p.status];
            const Icon = s.icon;
            const plan = pricingPlans.find((x) => x.id === p.planId);
            return (
              <article key={p.id} className="overflow-hidden rounded-3xl border border-line bg-white shadow-card">
                <a href={`/api/receipts/${p.id}/`} target="_blank" rel="noreferrer" className="group relative block h-64 bg-canvas">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/api/receipts/${p.id}/`} alt={`إيصال ${p.userName}`} className="size-full object-contain" loading="lazy" />
                  <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold text-ink opacity-0 shadow transition group-hover:opacity-100">
                    <ExternalLink size={13} aria-hidden="true" /> فتح بالحجم الكامل
                  </span>
                </a>
                <div className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate font-black text-ink">{p.userName}{p.businessName && <span className="font-bold text-muted"> · {p.businessName}</span>}</p>
                      <p className="truncate text-xs text-muted" dir="ltr">{p.userEmail}</p>
                    </div>
                    <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-extrabold ${s.cls}`}>
                      <Icon size={14} aria-hidden="true" /> {s.label}
                    </span>
                  </div>
                  <dl className="mt-4 grid grid-cols-2 gap-3 rounded-2xl bg-canvas p-4 text-sm">
                    <div><dt className="text-xs text-muted">الباقة</dt><dd className="font-extrabold text-ink">{plan?.name ?? p.planId}</dd></div>
                    <div><dt className="text-xs text-muted">المبلغ المطلوب</dt><dd className="font-extrabold text-ink">{formatEGP(p.amount)}</dd></div>
                    <div className="col-span-2"><dt className="text-xs text-muted">وقت الرفع</dt><dd className="font-bold text-ink">{formatDateTime(p.createdAt)}</dd></div>
                    {p.note && <div className="col-span-2"><dt className="text-xs text-muted">ملاحظة العميل</dt><dd className="font-bold text-ink">{p.note}</dd></div>}
                    {p.adminNote && <div className="col-span-2"><dt className="text-xs text-muted">ملاحظتك</dt><dd className="font-bold text-ink">{p.adminNote}</dd></div>}
                  </dl>

                  {p.status === "pending" && (
                    <form action={approvePayment} className="mt-4 space-y-3">
                      <input type="hidden" name="id" value={p.id} />
                      <input
                        name="adminNote"
                        maxLength={200}
                        placeholder="ملاحظة للعميل (اختياري) — مثلاً سبب الرفض"
                        className="h-11 w-full rounded-xl border border-line px-4 text-base outline-none sm:text-sm focus:border-brand focus:ring-4 focus:ring-brand/10"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <button type="submit" className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-4 py-3 text-sm font-bold text-white shadow-glow transition hover:bg-brand-dark">
                          <Check size={16} aria-hidden="true" /> تأكيد الدفع
                        </button>
                        <button type="submit" formAction={rejectPayment} className="inline-flex items-center justify-center gap-2 rounded-xl border border-rose-200 px-4 py-3 text-sm font-bold text-rose-600 transition hover:bg-rose-50">
                          <X size={16} aria-hidden="true" /> رفض
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
