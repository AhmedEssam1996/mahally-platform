import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { DashboardSidebar } from "@/components/dashboard/dashboard-nav";
import { getCurrentUser } from "@/lib/session";
import { loadSiteForUser } from "@/lib/sites";
import { isAdminEmail } from "@/lib/admin";
import { countPendingPayments } from "@/lib/db";

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/auth/reset/");
  const site = await loadSiteForUser(user.id);
  const admin = isAdminEmail(user.email);

  return (
    <div className="min-h-screen bg-canvas">
      <div className="bg-dots pointer-events-none fixed inset-0 opacity-60 [mask-image:linear-gradient(to_bottom,black,transparent_60%)]" aria-hidden="true" />
      <DashboardSidebar
        user={{ name: user.name, email: user.email }}
        siteUrl={site ? `/business/${site.slug}/` : null}
        adminPending={admin ? await countPendingPayments() : null}
      />
      <div className="relative lg:pr-72">
        <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-8 sm:py-10">{children}</main>
      </div>
    </div>
  );
}
