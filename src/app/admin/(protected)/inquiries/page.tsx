export const runtime = "nodejs";
import { bootstrapCms } from "@/lib/cms/bootstrap";

export const dynamic = "force-dynamic";
import { requireAdmin } from "@/lib/cms/auth";
import { listInquiries } from "@/lib/cms/repo";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/cms/db";

async function updateInquiryAction(formData: FormData) {
  "use server";
  await bootstrapCms();
  await requireAdmin("contacts");
  const id = String(formData.get("id")||"");
  const status = String(formData.get("status")||"new");
  const internal_notes = String(formData.get("internal_notes")||"");
  await db.prepare(`UPDATE inquiries SET status=?, internal_notes=?, updated_at=? WHERE id=?`).run(status, internal_notes, new Date().toISOString(), id);
  revalidatePath("/admin/inquiries");
}

export default async function AdminInquiries() {
  await bootstrapCms();
  await requireAdmin("contacts");
  const items = (await listInquiries()) as any[];
  return <div className="space-y-5">
    <div><p className="text-xs tracking-[0.2em] uppercase text-[#6b8f5e]">CRM</p><h1 className="mt-1 text-2xl sm:text-3xl font-semibold text-[#244a30]">Inquiries</h1><p className="mt-1 text-sm text-stone-600">Contact and partnership submissions stored in the CMS database.</p></div>
    <div className="space-y-3">
      {items.map((q:any)=> (
        <form key={q.id} action={updateInquiryAction} className="bg-white border border-stone-200 p-4 grid md:grid-cols-[minmax(0,1fr)_260px] gap-4">
          <input type="hidden" name="id" value={q.id} />
          <div>
            <div className="flex flex-wrap gap-x-3 gap-y-1 text-sm"><span className="font-semibold text-[#244a30]">{q.full_name}</span><span className="text-stone-500">{q.email}</span>{q.organization && <span className="text-stone-500">· {q.organization}</span>}<span className="text-stone-400">· {q.type}</span></div>
            <div className="mt-1 text-xs text-stone-500">{new Date(q.created_at).toLocaleString()} {q.country ? `· ${q.country}`: ""} {q.inquiry_type?`· ${q.inquiry_type}`:""}</div>
            {q.subject && <div className="mt-2 text-sm font-medium text-stone-800">{q.subject}</div>}
            <p className="mt-2 text-sm text-stone-700 whitespace-pre-wrap">{q.message}</p>
          </div>
          <div className="space-y-2">
            <label className="block text-sm"><span className="text-stone-700">Status</span>
              <select name="status" defaultValue={q.status} className="mt-1 w-full border border-stone-300 px-3 py-2 text-sm">
                <option value="new">New</option><option value="reviewed">Reviewed</option><option value="contacted">Contacted</option><option value="completed">Completed</option>
              </select>
            </label>
            <label className="block text-sm"><span className="text-stone-700">Internal notes</span>
              <textarea name="internal_notes" defaultValue={q.internal_notes||""} className="mt-1 w-full border border-stone-300 px-3 py-2 text-sm min-h-24" />
            </label>
            <button className="rounded-full bg-[#2f5a3a] text-white px-3 py-2 text-sm">Save</button>
          </div>
        </form>
      ))}
      {items.length===0 && <div className="bg-white border border-stone-200 p-6 text-sm text-stone-500">No inquiries yet.</div>}
    </div>
  </div>;
}


