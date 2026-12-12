"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CreditCard, ExternalLink, LayoutDashboard, LogOut, PenSquare, ReceiptText, UserCog } from "lucide-react";
import { logout } from "@/app/actions/auth";
import { Logo } from "@/components/shared/logo";
import { initials } from "@/components/shared/user-menu";

const items = [
  { href: "/dashboard/", label: "نظرة عامة", icon: LayoutDashboard, exact: true },
  { href: "/dashboard/site/", label: "موقعي", icon: PenSquare },
  { href: "/dashboard/plan/", label: "الباقة", icon: CreditCard },
  { href: "/dashboard/account/", label: "الحساب", icon: UserCog },
];

interface Props {
  user: { name: string; email: string };
  siteUrl: string | null;
  /** null = not an admin; number = pending receipts to review */
  adminPending: number | null;
}

export function DashboardSidebar({ user, siteUrl, adminPending }: Props) {
  const pathname = usePathname() ?? "";
  const nav = adminPending === null ? items : [...items, { href: "/dashboard/payments/", label: "المدفوعات", icon: ReceiptText, exact: false, badge: adminPending }];
  const active = (href: string, exact?: boolean) =>
    exact ? pathname === href || pathname === href.slice(0, -1) : pathname.startsWith(href.slice(0, -1));

  return (
    <>
      {/* desktop sidebar */}
      <aside className="fixed inset-y-0 right-0 z-40 hidden w-72 flex-col border-l border-line bg-white/80 p-5 backdrop-blur-xl lg:flex">
        <Link href="/" className="px-2 py-1" aria-label="محلّي، الصفحة الرئيسية"><Logo /></Link>
        <nav className="mt-10 flex flex-col gap-1" aria-label="لوحة التحكم">
          <p className="mb-2 px-3 text-[11px] font-extrabold tracking-wider text-muted/80">القائمة</p>
          {nav.map(({ href, label, icon: Icon, exact, ...rest }) => {
            const on = active(href, exact);
            return (
              <Link
                key={href}
                href={href}
                aria-current={on ? "page" : undefined}
                className={`group relative flex items-center gap-3 rounded-2xl px-3 py-3 text-sm font-bold transition ${
                  on ? "bg-brand text-white shadow-glow" : "text-muted hover:bg-canvas hover:text-ink"
                }`}
              >
                <Icon size={19} aria-hidden="true" className={on ? "" : "text-brand/70 group-hover:text-brand"} />
                {label}
                {"badge" in rest && Number(rest.badge) > 0 && (
                  <span className="mr-auto grid min-w-6 place-items-center rounded-full bg-rose-500 px-1.5 py-0.5 text-[11px] font-black text-white">{String(rest.badge)}</span>
                )}
              </Link>
            );
          })}
        </nav>

        {siteUrl && (
          <a
            href={siteUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-6 flex items-center justify-between rounded-2xl border border-dashed border-brand/30 bg-brand-soft/60 px-4 py-3 text-sm font-bold text-brand transition hover:bg-brand-soft"
          >
            افتح موقعي <ExternalLink size={16} aria-hidden="true" />
          </a>
        )}

        <div className="mt-auto rounded-2xl border border-line bg-canvas p-3">
          <div className="flex items-center gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-gradient-to-br from-brand to-brand-dark text-sm font-black text-white">
              {initials(user.name)}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-extrabold text-ink">{user.name}</p>
              <p className="truncate text-xs text-muted" dir="ltr">{user.email}</p>
            </div>
          </div>
          <form action={logout} className="mt-3">
            <button type="submit" className="flex w-full items-center justify-center gap-2 rounded-xl bg-white px-3 py-2.5 text-sm font-bold text-rose-600 shadow-card transition hover:bg-rose-50">
              <LogOut size={16} aria-hidden="true" /> تسجيل الخروج
            </button>
          </form>
        </div>
      </aside>

      {/* mobile top bar */}
      <div className="sticky top-0 z-40 border-b border-line bg-white/85 backdrop-blur-xl lg:hidden">
        <div className="flex h-16 items-center justify-between px-4">
          <Link href="/" aria-label="محلّي، الصفحة الرئيسية"><Logo showLatin={false} /></Link>
          <form action={logout}>
            <button type="submit" className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-bold text-rose-600 hover:bg-rose-50">
              <LogOut size={16} aria-hidden="true" /> خروج
            </button>
          </form>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-3" aria-label="لوحة التحكم">
          {nav.map(({ href, label, icon: Icon, exact, ...rest }) => {
            const on = active(href, exact);
            return (
              <Link
                key={href}
                href={href}
                aria-current={on ? "page" : undefined}
                className={`flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-bold ${
                  on ? "bg-brand text-white" : "bg-canvas text-muted"
                }`}
              >
                <Icon size={16} aria-hidden="true" /> {label}
                {"badge" in rest && Number(rest.badge) > 0 && <span className="rounded-full bg-rose-500 px-1.5 text-[11px] text-white">{String(rest.badge)}</span>}
              </Link>
            );
          })}
        </nav>
      </div>
    </>
  );
}
