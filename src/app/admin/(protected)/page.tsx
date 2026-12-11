export const runtime = "nodejs";
import { bootstrapCms } from "@/lib/cms/bootstrap";

export const dynamic = "force-dynamic";
import { requireAdmin } from "@/lib/cms/auth";
import { db } from "@/lib/cms/db";
import { mediaStats } from "@/lib/cms/media";
import Link from "next/link";

async function count(table: string, where = "") {
  const row = (await db.prepare(`SELECT COUNT(*) as c FROM ${table}${where ? ` WHERE ${where}` : ""}`)).get() as any;
  return row.c as number;
}

export default async function AdminDashboard() {
  await bootstrapCms();
  const { user } = await requireAdmin("dashboard");
  const stats = (await mediaStats()) as any;
  const cards = [
    { label: "Published Products", value: await count("products", "status='published'"), href: "/admin/products" },
    { label: "News / Articles", value: await count("news"), href: "/admin/news" },
    { label: "Media Files", value: stats.total, href: "/admin/media" },
    { label: "New Inquiries", value: await count("inquiries", "status='new'"), href: "/admin/inquiries" },
    { label: "Technologies", value: await count("technologies"), href: "/admin/technologies" },
    { label: "Fibers", value: await count("fibers"), href: "/admin/fibers" },
  ];
  const recentMedia = stats.recent as any[];
  const recentLogs = (await db.prepare(`SELECT * FROM activity_logs ORDER BY created_at DESC LIMIT 8`).all()) as any[];
  const recentInquiries = (await db.prepare(`SELECT * FROM inquiries ORDER BY created_at DESC LIMIT 5`).all()) as any[];

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs tracking-[0.2em] uppercase text-[#6b8f5e]">Dashboard</p>
        <h1 className="mt-1 text-2xl sm:text-3xl font-semibold text-[#244a30]">Welcome, {user.name.split(" ")[0]}</h1>
        <p className="mt-1 text-sm text-stone-600">Content and media overview for the Canaveda website.</p>
      </div>

      <div className="grid grid-cols-2 xl:grid-cols-6 gap-3">
        {cards.map((c) => (
          <Link key={c.label} href={c.href} className="bg-white border border-stone-200 p-4 hover:border-[#8aa77c]">
            <div className="text-2xl font-semibold text-[#2f5a3a]">{c.value}</div>
            <div className="mt-1 text-xs text-stone-600 leading-snug">{c.label}</div>
          </Link>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <section className="bg-white border border-stone-200 p-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-semibold text-[#244a30]">Recent Media</h2>
            <Link href="/admin/media" className="text-sm text-[#2f5a3a] underline">Open Media Library</Link>
          </div>
          <div className="mt-3 grid grid-cols-4 gap-2">
            {recentMedia.map((m: any) => (
              <div key={m.id} className="aspect-square bg-stone-100 border border-stone-200 overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={m.url} alt={m.alt_text || m.title} className="w-full h-full object-cover" />
              </div>
            ))}
            {recentMedia.length === 0 && <p className="col-span-4 text-sm text-stone-500">No media uploaded yet.</p>}
          </div>
          <p className="mt-3 text-xs text-stone-500">Storage used: {(Number(stats.bytes)/1024/1024).toFixed(2)} MB (local dev storage).</p>
        </section>

        <section className="bg-white border border-stone-200 p-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-semibold text-[#244a30]">Recent Inquiries</h2>
            <Link href="/admin/inquiries" className="text-sm text-[#2f5a3a] underline">View all</Link>
          </div>
          <div className="mt-3 space-y-2">
            {recentInquiries.map((q: any) => (
              <div key={q.id} className="border border-stone-100 p-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-medium text-stone-800 truncate">{q.full_name} <span className="text-stone-400 font-normal">· {q.type}</span></p>
                  <span className="text-[11px] px-2 py-0.5 bg-stone-100 text-stone-600">{q.status}</span>
                </div>
                <p className="text-xs text-stone-500 truncate mt-1">{q.subject || q.message}</p>
              </div>
            ))}
            {recentInquiries.length === 0 && <p className="text-sm text-stone-500">No inquiries yet.</p>}
          </div>
        </section>
      </div>

      <section className="bg-white border border-stone-200 p-4">
        <h2 className="font-semibold text-[#244a30]">Recent Activity</h2>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="text-left text-stone-500 border-b"><th className="py-2 pr-3">When</th><th className="py-2 pr-3">User</th><th className="py-2 pr-3">Action</th><th className="py-2">Module</th></tr></thead>
            <tbody>
              {recentLogs.map((l: any) => (
                <tr key={l.id} className="border-b border-stone-100">
                  <td className="py-2 pr-3 text-stone-500 whitespace-nowrap">{new Date(l.created_at).toLocaleString()}</td>
                  <td className="py-2 pr-3">{l.actor_name}</td>
                  <td className="py-2 pr-3">{l.action}</td>
                  <td className="py-2 text-stone-600">{l.module}</td>
                </tr>
              ))}
              {recentLogs.length === 0 && <tr><td className="py-3 text-stone-500" colSpan={4}>No activity yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}


