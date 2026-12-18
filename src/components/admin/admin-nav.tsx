"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, User, Folder, Layers, Award, Gamepad2, Image, Settings } from "lucide-react";

const navigation = [
  ["Overview", "/admin", LayoutDashboard],
  ["Me", "/admin/me", User],
  ["Projects", "/admin/projects", Folder],
  ["Skills", "/admin/skills", Layers],
  ["Certificates", "/admin/certificates", Award],
  ["Fun", "/admin/fun", Gamepad2],
  ["Media", "/admin/media", Image],
  ["Settings", "/admin/settings", Settings],
] as const;

export function AdminNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Administration" className="mt-6 flex gap-1 overflow-x-auto pb-2 lg:grid">
      {navigation.map(([label, href, Icon]) => (
        <Link key={href} href={href} aria-current={(href === "/admin" ? pathname === href : pathname === href || pathname.startsWith(href + "/")) ? "page" : undefined}
          className="flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-surface aria-[current=page]:bg-[#ebe5f9] aria-[current=page]:font-semibold aria-[current=page]:text-foreground motion-reduce:transition-none">
          <Icon size={16} strokeWidth={1.5} aria-hidden="true" />{label}
        </Link>
      ))}
    </nav>
  );
}
