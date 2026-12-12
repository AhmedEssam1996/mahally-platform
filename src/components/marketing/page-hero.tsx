import Link from "next/link";
import type { ReactNode } from "react";
import { ChevronLeft, Sparkles } from "lucide-react";

interface PageHeroProps {
  eyebrow: string;
  title: ReactNode;
  description: string;
  crumb: string;
  children?: ReactNode;
}

export function PageHero({ eyebrow, title, description, crumb, children }: PageHeroProps) {
  return (
    <section className="relative -mt-[76px] overflow-hidden bg-canvas pt-[76px]">
      <div className="bg-dots pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_75%)]" aria-hidden="true" />
      <div className="pointer-events-none absolute -right-40 -top-40 size-[460px] rounded-full bg-lime/40 blur-3xl" aria-hidden="true" />
      <div className="pointer-events-none absolute -left-32 top-10 size-[320px] rounded-full bg-brand/10 blur-3xl" aria-hidden="true" />
      <div className="container-shell relative py-14 sm:py-20">
        <nav aria-label="مسار الصفحة" className="mb-6 flex items-center gap-1.5 text-sm font-semibold text-muted">
          <Link href="/" className="transition hover:text-brand">الرئيسية</Link>
          <ChevronLeft size={15} aria-hidden="true" />
          <span className="text-ink">{crumb}</span>
        </nav>
        <div className="max-w-3xl animate-fade-up">
          <span className="inline-flex items-center gap-2 rounded-full border border-brand/15 bg-white/80 px-4 py-2 text-sm font-bold text-brand shadow-card backdrop-blur">
            <Sparkles size={15} aria-hidden="true" /> {eyebrow}
          </span>
          <h1 className="mt-5 text-4xl font-black leading-[1.3] tracking-tight text-ink sm:text-5xl">{title}</h1>
          <p className="mt-5 max-w-2xl text-base leading-8 text-muted sm:text-lg">{description}</p>
          {children && <div className="mt-8">{children}</div>}
        </div>
      </div>
    </section>
  );
}

export function Highlight({ children }: { children: ReactNode }) {
  return (
    <span className="relative inline-block">
      <span className="absolute inset-x-0 bottom-1 h-4 rounded-full bg-lime/80" aria-hidden="true" />
      <span className="relative text-brand">{children}</span>
    </span>
  );
}
