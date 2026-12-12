"use client";

import Image from "next/image";
import Link from "next/link";
import { Menu, MessageCircle, X } from "lucide-react";
import { useEffect, useState } from "react";
import type { BusinessConfig } from "@/types/business";
import { getGeneralInquiry } from "@/lib/whatsapp";
import { WhatsAppLink } from "@/components/shared/whatsapp-link";

export function BusinessHeader({ business, offsetTop = false }: { business: BusinessConfig; offsetTop?: boolean }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const hasContact = Boolean(
    business.address || business.phone || business.whatsapp || business.workingHours?.length ||
      business.socialLinks?.facebook || business.socialLinks?.instagram,
  );
  const navItems = [
    ...(business.products?.length ? [{ href: "#products", label: "المنتجات" }] : []),
    ...(business.services?.length ? [{ href: "#services", label: "الخدمات" }] : []),
    ...(business.about ? [{ href: "#about", label: "عنّا" }] : []),
    ...(business.gallery?.length ? [{ href: "#gallery", label: "الصور" }] : []),
    ...(hasContact ? [{ href: "#contact", label: "تواصل" }] : []),
  ];
  const solid = scrolled || menuOpen;

  return (
    <header id="top" className={`fixed inset-x-0 z-40 px-3 transition-all duration-500 sm:px-5 ${offsetTop ? "top-9" : "top-3"} ${solid ? "sm:top-3" : ""}`}>
      <div
        className={`mx-auto flex max-w-7xl items-center justify-between gap-4 rounded-2xl px-3 py-2.5 transition-all duration-500 sm:px-4 ${
          solid
            ? "border border-black/5 bg-white/85 text-ink shadow-[0_10px_40px_-15px_rgba(0,0,0,.25)] backdrop-blur-xl"
            : "border border-white/15 bg-white/10 text-white backdrop-blur-md"
        }`}
      >
        <Link href={`/business/${business.slug}/`} className="flex min-w-0 items-center gap-3" onClick={() => setMenuOpen(false)}>
          {business.logo ? (
            <Image src={business.logo} alt="" width={44} height={44} className="size-11 shrink-0 rounded-xl object-cover" />
          ) : (
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[var(--p)] text-lg font-black text-white shadow-lg" aria-hidden="true">
              {business.name.slice(0, 1)}
            </span>
          )}
          <span className="min-w-0">
            <span className="block truncate font-black">{business.name}</span>
            <span className={`block truncate text-xs ${solid ? "text-muted" : "text-white/70"}`}>{business.category}</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="أقسام الموقع">
          {navItems.map((item) => (
            <a key={item.href} href={item.href} className={`rounded-xl px-4 py-2 text-sm font-bold transition ${solid ? "text-muted hover:bg-[var(--a)] hover:text-[var(--p)]" : "text-white/85 hover:bg-white/15 hover:text-white"}`}>
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <WhatsAppLink
            number={business.whatsapp}
            message={getGeneralInquiry(business.name)}
            label="واتساب"
            className="shine inline-flex items-center gap-2 rounded-xl bg-[var(--p)] px-3.5 py-2.5 text-sm font-bold text-white shadow-lg transition hover:-translate-y-0.5 sm:px-4"
          >
            <MessageCircle size={17} aria-hidden="true" /> <span className="hidden sm:inline">اطلب على واتساب</span><span className="sm:hidden">واتساب</span>
          </WhatsAppLink>
          {navItems.length > 0 && (
            <button
              type="button"
              className={`grid size-11 place-items-center rounded-xl border lg:hidden ${solid ? "border-line" : "border-white/25"}`}
              aria-label={menuOpen ? "إغلاق القائمة" : "فتح القائمة"}
              aria-expanded={menuOpen}
              aria-controls="business-mobile-navigation"
              onClick={() => setMenuOpen((o) => !o)}
            >
              {menuOpen ? <X size={21} /> : <Menu size={21} />}
            </button>
          )}
        </div>
      </div>

      {menuOpen && (
        <nav id="business-mobile-navigation" className="mx-auto mt-2 max-w-7xl animate-fade-up rounded-2xl border border-black/5 bg-white p-2 shadow-soft lg:hidden" aria-label="أقسام الموقع">
          {navItems.map((item) => (
            <a key={item.href} href={item.href} className="block rounded-xl px-4 py-3 font-bold text-ink hover:bg-[var(--a)]" onClick={() => setMenuOpen(false)}>
              {item.label}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}
