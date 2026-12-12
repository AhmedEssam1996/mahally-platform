import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/components/auth/auth-shell";
import { SignupForm } from "@/components/auth/signup-form";
import { redirect } from "next/navigation";
import { pricingPlans } from "@/data/pricing/plans";
import { getCurrentUser } from "@/lib/session";

export const metadata: Metadata = {
  title: "إنشاء حساب",
  robots: { index: false },
};

export default async function SignupPage({ searchParams }: { searchParams: Promise<{ plan?: string }> }) {
  const { plan } = await searchParams;
  const chosen = pricingPlans.find((p) => p.id === plan);
  if (await getCurrentUser()) redirect(chosen ? "/dashboard/plan/" : "/dashboard/");
  return (
    <AuthShell
      title="ابدأ مع محلّي"
      subtitle={chosen ? `اخترت ${chosen.name}. أنشئ حسابك في أقل من دقيقة وكمّل الدفع من لوحة التحكم.` : "أنشئ حسابك في أقل من دقيقة، وبعدها نكمل مع بعض تجهيز موقعك."}
      footer={
        <>
          عندك حساب بالفعل؟{" "}
          <Link href="/login/" className="font-extrabold text-brand hover:underline">
            سجّل دخولك
          </Link>
        </>
      }
    >
      <SignupForm plan={chosen?.id} />
    </AuthShell>
  );
}
