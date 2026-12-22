import type { ReactNode } from "react";
import { headers } from "next/headers";
import { MarketingNav } from "@/components/marketing/marketing-nav";
import { MarketingFooter } from "@/components/marketing/marketing-footer";
import { isMarketingHost } from "@/lib/marketing-host";

// Chrome for the public marketing site. pwa-layout treats /welcome as
// "standalone" (no phone frame, no bottom app-nav), so this layout owns the
// full-width header + footer around every marketing page.
export default async function MarketingLayout({ children }: { children: ReactNode }) {
  // The nav needs to know whether this is the real marketing host, so its
  // home and language links stay on the marketing site everywhere.
  const host = (await headers()).get("host") ?? "";
  return (
    <div className="flex min-h-dvh flex-col bg-white text-ink">
      <MarketingNav onMarketingHost={isMarketingHost(host)} />
      <main className="flex-1">{children}</main>
      <MarketingFooter onMarketingHost={isMarketingHost(host)} />
    </div>
  );
}
