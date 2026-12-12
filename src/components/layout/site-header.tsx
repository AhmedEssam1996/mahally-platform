"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft, LayoutDashboard, LogIn, LogOut, Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Logo } from "@/components/shared/logo";
import { UserMenu, type MenuUser } from "@/components/shared/user-menu";
import { logout } from "@/app/actions/auth";

const links = [
  { href: "/#how-it-works", label: "كيف نعمل" },
  { href: "/demos/", label: "نماذج الأعمال" },
  { href: "/pricing/", label: "الأسعار" },
  { href: "/contact/", label: "تواصل معنا" },
];

export function SiteHeader({ user }: { user: MenuUser | null }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isActive = (href: string) => !href.startsWith("/#") && pathname?.startsWith(href.replace(/\/$/, ""));

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled || menuOpen
          ? "border-b border-line/80 bg-white/85 shadow-[0_6px_24px_-16px_rgba(20,32,27,.25)] backdrop-blur-xl"
          : "border-b border-transparent bg-white/0"
      }`}
    >
      <div className="container-shell flex h-[76px] items-center justify-between">
        <Link
          href="/"
          aria-label="محلّي، الصفحة الرئيسية"
          onClick={() => setMenuOpen(false)}
          className="rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
        >
          <Logo />
        </Link>

        <nav
          className="hidden items-center gap-1 rounded-full border border-line/80 bg-white/70 p-1 shadow-card backdrop-blur md:flex"
          aria-label="القائمة الرئيسية"
        >
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={isActive(link.href) ? "page" : undefined}
              className={`rounded-full px-4 py-2 text-sm font-bold transition ${
                isActive(link.href)
                  ? "bg-brand-soft text-brand"
                  : "text-muted hover:bg-canvas hover:text-ink"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          {user ? (
            <UserMenu user={user} />
          ) : (
            <>
              <Link
                href="/login/"
                className="rounded-xl px-4 py-3 text-sm font-bold text-ink transition hover:bg-white hover:text-brand"
              >
                تسجيل الدخول
              </Link>
              <Link href="/signup/" className="button-primary !px-5 !py-3">
                أنشئ حساب <ArrowLeft size={16} aria-hidden="true" />
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="grid size-11 place-items-center rounded-xl border border-line bg-white text-ink md:hidden"
          aria-label={menuOpen ? "إغلاق القائمة" : "فتح القائمة"}
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X size={21} /> : <Menu size={21} />}
        </button>
      </div>

      {menuOpen && (
        <nav
          id="mobile-navigation"
          className="animate-fade-up border-t border-line bg-white px-5 py-4 md:hidden"
          aria-label="القائمة الرئيسية"
        >
          <div className="container-shell flex flex-col gap-1">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-xl px-4 py-3 font-bold ${
                  isActive(link.href) ? "bg-brand-soft text-brand" : "text-ink hover:bg-canvas"
                }`}
                onClick={() => setMenuOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            <div className="mt-3 border-t border-line pt-3">
              {user ? (
                <>
                  <div className="flex items-center gap-3 px-3 pb-3">
                    <span className="grid size-10 place-items-center rounded-full bg-gradient-to-br from-brand to-brand-dark text-sm font-black text-white">
                      {user.name.trim().slice(0, 1)}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-extrabold text-ink">{user.name}</p>
                      <p className="truncate text-xs text-muted" dir="ltr">{user.email}</p>
                    </div>
                  </div>
                  <Link href="/dashboard/" className="button-primary w-full" onClick={() => setMenuOpen(false)}>
                    <LayoutDashboard size={17} aria-hidden="true" /> لوحة التحكم
                  </Link>
                  <form action={logout} className="mt-2">
                    <button type="submit" className="flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold text-rose-600 hover:bg-rose-50">
                      <LogOut size={17} aria-hidden="true" /> تسجيل الخروج
                    </button>
                  </form>
                </>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link href="/login/" className="button-secondary" onClick={() => setMenuOpen(false)}>
                    <LogIn size={17} aria-hidden="true" /> دخول
                  </Link>
                  <Link href="/signup/" className="button-primary" onClick={() => setMenuOpen(false)}>
                    أنشئ حساب
                  </Link>
                </div>
              )}
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
