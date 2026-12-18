import Link from "next/link";
import type { ReactNode } from "react";
import { SessionMonitor, SignOutButton } from "@/components/admin/session-monitor";
import { requireAdministratorSession } from "@/lib/cms/admin";
import { AdminNav } from "@/components/admin/admin-nav";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 120;
export const metadata = { title: "Administration", robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const { email: actor, deadline, serverNow } = await requireAdministratorSession();
  return (
    <div className="cms-shell min-h-dvh bg-[#f8f8fa] lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
      <SessionMonitor initialDeadline={deadline} serverNow={serverNow} />
      <a href="#admin-content" className="sr-only focus:not-sr-only focus:absolute focus:z-20 focus:bg-background focus:p-3">Skip to content</a>
      <aside className="border-b border-border bg-background p-4 lg:sticky lg:top-0 lg:h-dvh lg:border-r lg:border-b-0">
        <Link href="/admin" className="font-display text-xl font-bold">Portfolio</Link>
        <AdminNav />
        <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-border pt-4 text-sm lg:block">
          <p className="break-all text-muted-foreground">{actor}</p>
          <Link className="text-accent lg:mt-3 lg:block" href="/">View portfolio</Link>
          <SignOutButton />
        </div>
      </aside>
      <main id="admin-content" tabIndex={-1} className="mx-auto w-full max-w-[90rem] min-w-0 p-4 sm:p-6 xl:p-8">{children}</main>
    </div>
  );
}
