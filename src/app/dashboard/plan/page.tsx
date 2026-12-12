import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PlanPicker } from "@/components/dashboard/plan-picker";
import { PaymentHistory } from "@/components/dashboard/payment-history";
import { listPaymentsForUser } from "@/lib/db";
import { pricingPlans } from "@/data/pricing/plans";
import { getCurrentUser } from "@/lib/session";

export const metadata: Metadata = { title: "الباقة", robots: { index: false } };

export default async function PlanPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login/?next=/dashboard/plan/");
  const payments = await listPaymentsForUser(user.id);
  // newest payment per plan (list is newest first)
  const latest: Record<string, { status: "pending" | "approved" | "rejected"; adminNote: string }> = {};
  for (const p of payments) if (!latest[p.planId]) latest[p.planId] = { status: p.status, adminNote: p.adminNote };

  return (
    <div>
      <p className="text-sm font-bold text-brand">الباقة</p>
      <h1 className="mt-1 text-3xl font-black text-ink">اختار باقتك</h1>
      <p className="mt-2 mb-8 text-sm text-muted">اختار باقتك، حوّل قيمتها على رقم الدفع، وفي الآخر ارفع صورة تثبت التحويل.</p>
      <PlanPicker plans={pricingPlans} current={user.planId} userName={user.name} latest={latest} />
      <div className="mt-6">
        <PaymentHistory payments={payments} />
      </div>
    </div>
  );
}
