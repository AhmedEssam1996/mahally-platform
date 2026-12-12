import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/login-form";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";

export const metadata: Metadata = {
  title: "تسجيل الدخول",
  robots: { index: false },
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  if (await getCurrentUser()) redirect(next?.startsWith("/") && !next.startsWith("//") ? next : "/dashboard/");
  return (
    <AuthShell
      title="أهلاً بيك تاني 👋"
      subtitle="سجّل دخولك عشان تتابع موقع نشاطك وباقتك."
      footer={
        <>
          لسه معندكش حساب؟{" "}
          <Link href="/signup/" className="font-extrabold text-brand hover:underline">
            أنشئ حساب جديد
          </Link>
        </>
      }
    >
      <LoginForm next={next} />
    </AuthShell>
  );
}
