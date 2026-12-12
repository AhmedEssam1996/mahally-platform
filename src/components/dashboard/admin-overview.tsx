import Link from "next/link";
import { ArrowUpLeft, Banknote, Clock3, ExternalLink, Globe, Users } from "lucide-react";
import { pricingPlans } from "@/data/pricing/plans";
import { STATUS, formatDateTime } from "@/components/dashboard/payment-history";
import { adminStats, listCustomers } from "@/lib/db";
import { formatEGP } from "@/lib/format";

export async function AdminOverview({ name, adminEmail }: { name: string; adminEmail: string }) {
  const [stats, allCustomers] = await Promise.all([adminStats(), listCustomers()]);
  const customers = allCustomers.filter((c) => c.email.toLowerCase() !== adminEmail.toLowerCase());
  const cards = [
    { label: "العملاء", value: String(customers.length), icon: Users, tone: "bg-sky-50 text-sky-700" },
    { label: "مواقع منشورة", value: String(stats.published), icon: Globe, tone: "bg-emerald-50 text-emerald-700" },
    { label: "إيصالات مستنية مراجعة", value: String(stats.pending), icon: Clock3, tone: "bg-amber-50 text-amber-700", href: "/dashboard/payments/" },
    { label: "مدفوعات مؤكدة", value: formatEGP(stats.approvedTotal), icon: Banknote, tone: "bg-brand-soft text-brand", href: "/dashboard/payments/?status=approved" },
  ];

  return (
    <div className="space-y-6">
      <section className="relative animate-fade-up overflow-hidden rounded-[32px] bg-ink p-7 text-white shadow-soft sm:p-10">
        <div className="aurora pointer-events-none absolute inset-0 opacity-90" aria-hidden="true" />
        <div className="bg-dots-light pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="relative">
          <p className="inline-flex rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-lime">لوحة المدير</p>
          <h1 className="mt-4 text-3xl font-black sm:text-5xl">أهلاً، {name.split(/\s+/)[0]} 👋</h1>
          <p className="mt-3 max-w-lg leading-7 text-white/75">
            {stats.pending > 0 ? <>عندك <strong className="text-lime">{stats.pending}</strong> إيصال مستني مراجعتك.</> : "مفيش إيصالات مستنية. كله تمام."}
          </p>
          {stats.pending > 0 && (
            <Link href="/dashboard/payments/" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-lime px-5 py-3 text-sm font-extrabold text-ink shadow-lg transition hover:-translate-y-0.5 hover:bg-white">
              راجع الإيصالات <ArrowUpLeft size={16} aria-hidden="true" />
            </Link>
          )}
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(({ label, value, icon: Icon, tone, href }) => {
          const body = (
            <>
              <span className={`grid size-11 place-items-center rounded-2xl ${tone}`}><Icon size={21} aria-hidden="true" /></span>
              <p className="mt-5 text-sm text-muted">{label}</p>
              <p className="mt-1 text-2xl font-black text-ink">{value}</p>
            </>
          );
          return href ? (
            <Link key={label} href={href} className="rounded-3xl border border-line bg-white p-6 shadow-card transition hover:-translate-y-1 hover:shadow-soft">{body}</Link>
          ) : (
            <article key={label} className="rounded-3xl border border-line bg-white p-6 shadow-card">{body}</article>
          );
        })}
      </section>

      <section className="rounded-3xl border border-line bg-white p-6 shadow-card sm:p-8">
        <h2 className="text-xl font-black text-ink">العملاء</h2>
        {customers.length === 0 ? (
          <p className="mt-4 text-sm text-muted">لسه مفيش عملاء مسجلين.</p>
        ) : (
          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[720px] text-right text-sm">
              <thead>
                <tr className="border-b border-line text-xs text-muted">
                  <th className="pb-3 font-bold">العميل</th>
                  <th className="pb-3 font-bold">الباقة</th>
                  <th className="pb-3 font-bold">الدفع</th>
                  <th className="pb-3 font-bold">الموقع</th>
                  <th className="pb-3 font-bold">تاريخ التسجيل</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {customers.map((c) => {
                  const plan = pricingPlans.find((p) => p.id === c.planId);
                  const pay = c.paymentStatus ? STATUS[c.paymentStatus] : null;
                  return (
                    <tr key={c.id} className="align-middle">
                      <td className="py-3.5">
                        <p className="font-extrabold text-ink">{c.name}{c.businessName && <span className="font-bold text-muted"> · {c.businessName}</span>}</p>
                        <p className="text-xs text-muted" dir="ltr">{c.email}</p>
                      </td>
                      <td className="py-3.5 font-bold text-ink">{plan ? plan.name : <span className="text-muted">—</span>}</td>
                      <td className="py-3.5">
                        {pay ? (
                          <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-extrabold ${pay.cls}`}>{pay.label}</span>
                        ) : (
                          <span className="text-xs text-muted">لسه مدفعش</span>
                        )}
                      </td>
                      <td className="py-3.5">
                        {c.slug ? (
                          <a href={`/business/${c.slug}/`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 font-bold text-brand hover:underline" dir="ltr">
                            {c.slug} <ExternalLink size={13} aria-hidden="true" />
                          </a>
                        ) : (
                          <span className="text-xs text-muted">مفيش</span>
                        )}
                        {c.slug && (
                          <span className={`mr-2 text-[11px] font-bold ${c.published ? "text-emerald-600" : "text-amber-600"}`}>{c.published ? "منشور" : "مسودة"}</span>
                        )}
                      </td>
                      <td className="py-3.5 text-xs text-muted">{formatDateTime(c.createdAt)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
