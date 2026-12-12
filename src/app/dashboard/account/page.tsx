import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PasswordForm, ProfileForm } from "@/components/dashboard/account-forms";
import { getCurrentUser } from "@/lib/session";

export const metadata: Metadata = { title: "الحساب", robots: { index: false } };

export default async function AccountPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login/?next=/dashboard/account/");
  const since = new Intl.DateTimeFormat("ar-EG", { dateStyle: "long" }).format(new Date(user.createdAt.replace(" ", "T") + "Z"));

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-bold text-brand">الحساب</p>
        <h1 className="mt-1 text-3xl font-black text-ink">إعدادات الحساب</h1>
        <p className="mt-2 text-sm text-muted">عضو منذ {since}</p>
      </div>
      <section className="animate-fade-up rounded-3xl border border-line bg-white p-6 shadow-card sm:p-8">
        <h2 className="mb-6 text-xl font-black text-ink">بياناتك</h2>
        <ProfileForm name={user.name} businessName={user.businessName} email={user.email} />
      </section>
      <section className="animate-fade-up rounded-3xl border border-line bg-white p-6 shadow-card [animation-delay:100ms] sm:p-8">
        <h2 className="mb-6 text-xl font-black text-ink">تغيير كلمة السر</h2>
        <PasswordForm />
      </section>
    </div>
  );
}
