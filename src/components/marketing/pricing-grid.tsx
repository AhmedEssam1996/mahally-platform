import Link from "next/link";
import { ArrowLeft, Check, MessageCircle } from "lucide-react";
import { pricingPlans } from "@/data/pricing/plans";
import { formatEGP } from "@/lib/format";
import { createWhatsAppUrl, platformWhatsApp } from "@/lib/whatsapp";

export function PricingGrid() {
  return (
    <div className="grid items-stretch gap-5 lg:grid-cols-3">
      {pricingPlans.map((plan) => {
        const href = createWhatsAppUrl(
          platformWhatsApp,
          `مرحباً، أود الاستفسار عن ${plan.name} من محلّي.`,
        );
        const className = `mt-7 inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-sm font-bold transition ${
          plan.featured
            ? "bg-brand text-white shadow-glow hover:bg-brand-dark"
            : "border border-line bg-white text-ink hover:border-brand hover:text-brand"
        }`;

        return (
          <article
            key={plan.id}
            className={`relative flex flex-col rounded-3xl border bg-white p-6 transition hover:-translate-y-1 sm:p-7 ${
              plan.featured
                ? "border-brand shadow-soft ring-4 ring-brand/10"
                : "border-line shadow-card hover:shadow-soft"
            }`}
          >
            {plan.featured && (
              <span className="absolute -top-3 right-6 rounded-full bg-lime px-3 py-1 text-xs font-extrabold text-ink">
                الاختيار الأنسب
              </span>
            )}
            <h3 className="text-xl font-extrabold">{plan.name}</h3>
            <p className="mt-2 min-h-12 text-sm leading-6 text-muted">{plan.description}</p>
            <p className="mt-5">
              <span className="text-4xl font-black text-ink">{formatEGP(plan.price)}</span>
              {plan.period && <span className="mr-2 text-sm text-muted">{plan.period}</span>}
            </p>
            <ul className="mt-6 flex-1 space-y-3 border-t border-line pt-6">
              {plan.features.map((feature) => (
                <li key={feature} className="flex gap-2.5 text-sm leading-6 text-muted">
                  <Check className="mt-1 shrink-0 text-brand" size={16} aria-hidden="true" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
            <Link href={`/signup/?plan=${plan.id}`} className={className}>
              {plan.cta} <ArrowLeft size={16} aria-hidden="true" />
            </Link>
            {href && (
              <a href={href} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center justify-center gap-1.5 text-xs font-bold text-muted transition hover:text-brand">
                <MessageCircle size={14} aria-hidden="true" /> عندك سؤال؟ كلّمنا على واتساب
              </a>
            )}
          </article>
        );
      })}
    </div>
  );
}
