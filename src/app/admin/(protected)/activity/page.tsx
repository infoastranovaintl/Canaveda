export const runtime = "nodejs";
import { bootstrapCms } from "@/lib/cms/bootstrap";

export const dynamic = "force-dynamic";
import { requireAdmin } from "@/lib/cms/auth";
import { db } from "@/lib/cms/db";

export default async function AdminActivity() {
  await bootstrapCms();
  await requireAdmin("activity-logs");
  const logs = (await db.prepare(`SELECT * FROM activity_logs ORDER BY created_at DESC LIMIT 200`).all()) as any[];
  return <div className="space-y-5">
    <div><p className="text-xs tracking-[0.2em] uppercase text-[#6b8f5e]">Audit</p><h1 className="mt-1 text-2xl sm:text-3xl font-semibold text-[#244a30]">Activity Logs</h1><p className="mt-1 text-sm text-stone-600">Recent admin/content actions.</p></div>
    <div className="bg-white border border-stone-200 overflow-x-auto">
      <table className="w-full text-sm"><thead><tr className="text-left text-stone-500 border-b"><th className="p-3">When</th><th className="p-3">Actor</th><th className="p-3">Action</th><th className="p-3">Module</th><th className="p-3">Entity</th><th className="p-3">Metadata</th></tr></thead>
      <tbody>{logs.map((l:any)=>(<tr key={l.id} className="border-b border-stone-100 align-top"><td className="p-3 whitespace-nowrap text-stone-500">{new Date(l.created_at).toLocaleString()}</td><td className="p-3">{l.actor_name}</td><td className="p-3">{l.action}</td><td className="p-3">{l.module}</td><td className="p-3 text-stone-500">{l.entity_type}{l.entity_id?`:${l.entity_id.slice(0,8)}`:""}</td><td className="p-3 text-xs text-stone-500 max-w-[320px] truncate">{l.metadata_json}</td></tr>))}
      {logs.length===0 && <tr><td className="p-4 text-stone-500" colSpan={6}>No activity yet.</td></tr>}</tbody></table>
    </div>
  </div>;
}


