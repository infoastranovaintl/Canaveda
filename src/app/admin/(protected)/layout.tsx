export const runtime = "nodejs";
import Link from "next/link";

export const dynamic = "force-dynamic";
import { ReactNode } from "react";
import { requireAdmin, roleCan } from "@/lib/cms/auth";

import { bootstrapCms } from "@/lib/cms/bootstrap";
import { LayoutDashboard, Image as ImageIcon, FileText, Package, Leaf, FlaskConical, Grid2X2, Newspaper, Users, Handshake, MessageSquare, Menu, Settings, ScrollText, LogOut } from "lucide-react";

const nav = [
  { href: "/admin", label: "Dashboard", key: "dashboard", icon: LayoutDashboard },
  { href: "/admin/media", label: "Media Library", key: "media", icon: ImageIcon },
  { href: "/admin/pages", label: "Pages", key: "pages", icon: FileText },
  { href: "/admin/products", label: "Products", key: "products", icon: Package },
  { href: "/admin/fibers", label: "Fibers", key: "fibers", icon: Leaf },
  { href: "/admin/technologies", label: "Technologies", key: "technologies", icon: FlaskConical },
  { href: "/admin/applications", label: "Applications", key: "applications", icon: Grid2X2 },
  { href: "/admin/news", label: "News", key: "news", icon: Newspaper },
  { href: "/admin/team", label: "Team", key: "team", icon: Users },
  { href: "/admin/inquiries", label: "Inquiries", key: "contacts", icon: MessageSquare },
  { href: "/admin/partnerships", label: "Partnerships", key: "partnerships", icon: Handshake },
  { href: "/admin/menus", label: "Menus", key: "menus", icon: Menu },
  { href: "/admin/settings", label: "Settings", key: "settings", icon: Settings },
  { href: "/admin/activity", label: "Activity Logs", key: "activity-logs", icon: ScrollText },
];

export default async function AdminLayout({ children }: { children: ReactNode }) {
  await bootstrapCms();
  const session = await requireAdmin("dashboard");
  const items = nav.filter((n) => roleCan(session.user.role, n.key));
  return (
    <div className="min-h-screen bg-[#f6f5f1] text-stone-900">
      <div className="lg:flex">
        <aside className="bg-[#1f3f2a] text-stone-100 lg:w-64 lg:min-h-screen lg:sticky lg:top-0">
          <div className="px-5 py-5 border-b border-white/10">
            <p className="text-[11px] tracking-[0.24em] uppercase text-[#b7d3aa]">Canaveda</p>
            <p className="mt-1 text-lg font-semibold">Admin Panel</p>
            <p className="mt-2 text-xs text-stone-300 truncate">{session.user.name} · {session.user.role}</p>
          </div>
          <nav className="p-3 grid grid-cols-2 gap-1 sm:grid-cols-3 lg:grid-cols-1">
            {items.map((item) => { const Icon = item.icon; return (
              <Link key={item.href} href={item.href} className="flex items-center gap-2 px-3 py-2 rounded text-sm text-stone-200 hover:bg-white/10 hover:text-white">
                <Icon size={16} className="shrink-0 text-[#c8dbbf]" />
                <span className="truncate">{item.label}</span>
              </Link>
            ); })}
          </nav>
          <div className="p-3 border-t border-white/10">
            <form action="/api/admin/logout" method="post">
              <button className="w-full flex items-center gap-2 px-3 py-2 rounded-full text-sm text-stone-200 hover:bg-white/10 hover:text-white">
                <LogOut size={16} /> Sign out
              </button>
            </form>
            <Link href="/" className="mt-1 block px-3 py-2 text-xs text-stone-300 hover:text-white">View public site →</Link>
          </div>
        </aside>
        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}



