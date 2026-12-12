import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, Check, MessageCircle, MonitorSmartphone, Store } from "lucide-react";
import { Logo } from "@/components/shared/logo";

const perks = [
  { icon: Store, text: "موقع احترافي يعرض منتجاتك وخدماتك" },
  { icon: MessageCircle, text: "استفسارات العملاء توصلك على واتساب" },
  { icon: MonitorSmartphone, text: "مصمم للموبايل من الأول" },
];

interface AuthShellProps {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer: ReactNode;
}

export function AuthShell({ title, subtitle, children, footer }: AuthShellProps) {
  return (
    <main className="grid min-h-screen bg-white lg:grid-cols-[1fr_1.05fr]">
      <section className="relative flex flex-col px-5 py-6 sm:px-10 lg:px-16">
        <div className="flex items-center justify-between">
          <Link href="/" aria-label="محلّي، الصفحة الرئيسية">
            <Logo />
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-bold text-muted transition hover:bg-canvas hover:text-ink"
          >
            <ArrowRight size={16} aria-hidden="true" /> الرئيسية
          </Link>
        </div>

        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-12">
          <div className="animate-fade-up">
            <h1 className="text-3xl font-black tracking-tight text-ink sm:text-4xl">{title}</h1>
            <p className="mt-3 leading-7 text-muted">{subtitle}</p>
            <div className="mt-8">{children}</div>
            <div className="mt-8 border-t border-line pt-6 text-center text-sm text-muted">{footer}</div>
          </div>
        </div>
      </section>

      <aside className="relative hidden overflow-hidden bg-gradient-to-br from-brand to-brand-dark p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="aurora pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="bg-dots-light pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="pointer-events-none absolute -left-24 -top-24 size-96 rounded-full bg-lime/20 blur-3xl" aria-hidden="true" />
        <div className="pointer-events-none absolute -bottom-32 right-0 size-[28rem] rounded-full border-[60px] border-white/5" aria-hidden="true" />

        <span className="relative inline-flex w-fit items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-bold text-lime backdrop-blur">
          <span className="size-2 rounded-full bg-lime" aria-hidden="true" />
          لأصحاب المشروعات المحلية
        </span>

        <div className="relative">
          <h2 className="max-w-md text-4xl font-black leading-[1.35]">
            مشروعك يستاهل مكان أونلاين يشبهه
          </h2>
          <ul className="mt-8 space-y-4">
            {perks.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-white/85">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white/10 text-lime backdrop-blur">
                  <Icon size={19} aria-hidden="true" />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative max-w-sm animate-float rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-full bg-lime text-ink">
              <Check size={18} strokeWidth={3} aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-extrabold">حسابك = لوحة تحكم لموقعك</p>
              <p className="mt-0.5 text-xs text-white/65">تابع حالة موقعك وباقتك من مكان واحد</p>
            </div>
          </div>
        </div>
      </aside>
    </main>
  );
}
