import Link from "next/link";
import { ArrowLeft } from "lucide-react";

interface CtaBannerProps {
  eyebrow?: string;
  title: string;
  text: string;
  primary?: { href: string; label: string };
  secondary?: { href: string; label: string };
}

export function CtaBanner({
  eyebrow = "خلينا نبدأ",
  title,
  text,
  primary = { href: "/signup/", label: "أنشئ حسابك" },
  secondary = { href: "/contact/", label: "تواصل معنا" },
}: CtaBannerProps) {
  return (
    <div className="relative overflow-hidden rounded-[32px] bg-gradient-to-l from-brand to-brand-dark px-6 py-12 text-white shadow-soft sm:px-12 sm:py-14">
      <div className="bg-dots-light pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="absolute -left-10 -top-16 size-64 rounded-full border-[40px] border-white/5" aria-hidden="true" />
      <div className="absolute -bottom-20 left-1/3 size-56 rounded-full bg-lime/20 blur-3xl" aria-hidden="true" />
      <div className="relative flex flex-col items-start justify-between gap-7 md:flex-row md:items-center">
        <div className="max-w-2xl">
          <p className="text-sm font-bold text-lime">{eyebrow}</p>
          <h2 className="mt-3 text-3xl font-black leading-tight sm:text-4xl">{title}</h2>
          <p className="mt-3 leading-7 text-white/75">{text}</p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-3">
          <Link href={primary.href} className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-4 text-sm font-extrabold text-brand shadow-lg transition hover:-translate-y-0.5 hover:bg-lime">
            {primary.label} <ArrowLeft size={17} aria-hidden="true" />
          </Link>
          <Link href={secondary.href} className="inline-flex items-center gap-2 rounded-xl border border-white/25 px-6 py-4 text-sm font-extrabold text-white transition hover:bg-white/10">
            {secondary.label}
          </Link>
        </div>
      </div>
    </div>
  );
}
