import type { ReactNode } from "react";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { SignedOutToast } from "@/components/shared/signed-out-toast";
import { getCurrentUser } from "@/lib/session";

export async function MarketingShell({ children }: { children: ReactNode }) {
  const user = await getCurrentUser();
  return (
    <>
      <SiteHeader user={user ? { name: user.name, email: user.email } : null} />
      {children}
      <SiteFooter />
      <SignedOutToast />
    </>
  );
}
