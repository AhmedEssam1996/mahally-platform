import Link from "next/link";
import { ArrowUpLeft } from "lucide-react";
import { Logo } from "@/components/shared/logo";

export function SiteFooter() {
  return (
    <footer className="relative overflow-hidden bg-ink text-white">
      <div className="bg-dots-light pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="pointer-events-none absolute -bottom-32 -left-24 size-80 rounded-full bg-brand/30 blur-3xl" aria-hidden="true" />
      <div className="container-shell relative grid gap-10 py-14 md:grid-cols-[1.4fr_.8fr_.8fr] md:py-16">
        <div>
          <Link href="/" className="inline-flex" aria-label="محلّي، الصفحة الرئيسية">
            <Logo tone="light" />
          </Link>
          <p className="mt-4 max-w-sm text-sm leading-7 text-white/65">
            مساحتك على الإنترنت تبدأ من هنا. مواقع بسيطة واحترافية تساعد نشاطك المحلي يوصل
            لعملاء أكتر.
          </p>
        </div>
        <div>
          <h2 className="font-bold">اكتشف محلّي</h2>
          <div className="mt-4 flex flex-col gap-3 text-sm text-white/65">
            <Link className="hover:text-white" href="/#how-it-works">كيف نعمل</Link>
            <Link className="hover:text-white" href="/demos/">نماذج الأعمال</Link>
            <Link className="hover:text-white" href="/pricing/">الباقات والأسعار</Link>
          </div>
        </div>
        <div>
          <h2 className="font-bold">جاهز تبدأ؟</h2>
          <p className="mt-4 text-sm leading-7 text-white/65">
            احكي لنا عن نشاطك، ونساعدك تختار الشكل المناسب لموقعك.
          </p>
          <Link href="/contact/" className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-lime">
            تواصل معنا <ArrowUpLeft size={16} aria-hidden="true" />
          </Link>
        </div>
      </div>
      <div className="relative border-t border-white/10">
        <div className="container-shell flex flex-col gap-2 py-5 text-xs text-white/50 sm:flex-row sm:items-center sm:justify-between">
          <span>© {new Date().getFullYear()} محلّي. جميع الحقوق محفوظة.</span>
          <span>صُنع للمشروعات المحلية في مصر</span>
        </div>
      </div>
    </footer>
  );
}
