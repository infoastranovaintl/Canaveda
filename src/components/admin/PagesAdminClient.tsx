"use client";
import { useState } from "react";

type Page = { id:string; slug:string; title:string; subtitle:string; hero_heading:string; hero_description:string; hero_image_id:string|null; hero_image_url:string|null; seo_title:string; seo_description:string; status:string };
type Media = { id:string; title:string; url:string; alt_text:string };

export default function PagesAdminClient({ pages, media }: { pages: Page[]; media: Media[] }) {
  const [items, setItems] = useState(pages);
  const [selectedId, setSelectedId] = useState(pages[0]?.id || "");
  const selected = items.find(p=>p.id===selectedId) || items[0];
  const [msg, setMsg] = useState(""); const [err, setErr] = useState(""); const [saving, setSaving] = useState(false);

  function setField<K extends keyof Page>(k:K,v:Page[K]) { if(!selected) return; setItems(prev=>prev.map(p=>p.id===selected.id?{...p,[k]:v}:p)); }

  async function save() {
    if(!selected) return; setSaving(true); setMsg(""); setErr("");
    const r = await fetch(`/api/admin/pages/${selected.id}`, { method:"PATCH", headers:{"Content-Type":"application/json"}, body: JSON.stringify(selected) });
    const d = await r.json(); setSaving(false);
    if(!r.ok){ setErr(d.error||"Save failed"); return; }
    setMsg("Page saved.");
  }

  if (!selected) return <p className="text-sm text-stone-500">No pages found.</p>;
  return (
    <div className="space-y-5">
      <div><p className="text-xs tracking-[0.2em] uppercase text-[#6b8f5e]">Content</p><h1 className="mt-1 text-2xl sm:text-3xl font-semibold text-[#244a30]">Pages</h1><p className="mt-1 text-sm text-stone-600">Edit page hero/SEO content and assign managed hero images.</p></div>
      {err && <div className="border border-red-200 bg-red-50 text-red-700 px-3 py-2 text-sm">{err}</div>}
      {msg && <div className="border border-green-200 bg-green-50 text-green-800 px-3 py-2 text-sm">{msg}</div>}
      <div className="grid lg:grid-cols-[260px_minmax(0,1fr)] gap-4">
        <div className="bg-white border border-stone-200 p-2">
          {items.map(p=> (
            <button key={p.id} onClick={()=>setSelectedId(p.id)} className={`w-full text-left px-3 py-2 text-sm rounded-lg border-b border-stone-100 last:border-b-0 ${p.id===selected.id?"bg-[#f1f6ee] text-[#244a30] font-medium":"hover:bg-stone-50"}`}>
              <div>{p.title}</div><div className="text-[11px] text-stone-500">/{p.slug} · {p.status}</div>
            </button>
          ))}
        </div>
        <div className="bg-white border border-stone-200 p-4 space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <label className="block"><span className="text-sm font-medium text-stone-700">Title</span><input value={selected.title} onChange={e=>setField("title",e.target.value)} className="mt-1 w-full border border-stone-300 px-3 py-2 text-sm" /></label>
            <label className="block"><span className="text-sm font-medium text-stone-700">Status</span><select value={selected.status} onChange={e=>setField("status",e.target.value)} className="mt-1 w-full border border-stone-300 px-3 py-2 text-sm"><option value="published">Published</option><option value="draft">Draft</option></select></label>
          </div>
          <label className="block"><span className="text-sm font-medium text-stone-700">Subtitle / Eyebrow</span><input value={selected.subtitle} onChange={e=>setField("subtitle",e.target.value)} className="mt-1 w-full border border-stone-300 px-3 py-2 text-sm" /></label>
          <label className="block"><span className="text-sm font-medium text-stone-700">Hero heading</span><input value={selected.hero_heading} onChange={e=>setField("hero_heading",e.target.value)} className="mt-1 w-full border border-stone-300 px-3 py-2 text-sm" /></label>
          <label className="block"><span className="text-sm font-medium text-stone-700">Hero description</span><textarea value={selected.hero_description} onChange={e=>setField("hero_description",e.target.value)} className="mt-1 w-full border border-stone-300 px-3 py-2 text-sm min-h-28" /></label>
          <label className="block"><span className="text-sm font-medium text-stone-700">Hero image (from Media Library)</span>
            <select value={selected.hero_image_id||""} onChange={e=>setField("hero_image_id", e.target.value||null)} className="mt-1 w-full border border-stone-300 px-3 py-2 text-sm">
              <option value="">No image / keep empty</option>
              {media.map(m=> <option key={m.id} value={m.id}>{m.title || m.url}</option>)}
            </select>
          </label>
          {selected.hero_image_id && (()=>{ const m = media.find(x=>x.id===selected.hero_image_id); return m ? <div className="flex items-center gap-3"><img src={m.url} alt={m.alt_text||m.title} className="w-28 h-20 object-cover border bg-stone-100" /><div className="text-xs text-stone-500">{m.title}<br/>{m.url}</div></div> : null; })()}
          <div className="grid sm:grid-cols-2 gap-4">
            <label className="block"><span className="text-sm font-medium text-stone-700">SEO title</span><input value={selected.seo_title} onChange={e=>setField("seo_title",e.target.value)} className="mt-1 w-full border border-stone-300 px-3 py-2 text-sm" /></label>
            <label className="block"><span className="text-sm font-medium text-stone-700">SEO description</span><input value={selected.seo_description} onChange={e=>setField("seo_description",e.target.value)} className="mt-1 w-full border border-stone-300 px-3 py-2 text-sm" /></label>
          </div>
          <div className="flex gap-2"><button onClick={save} disabled={saving} className="rounded-full bg-[#2f5a3a] text-white px-4 py-2 text-sm disabled:opacity-50">{saving?"Saving...":"Save page"}</button><a href={`/${selected.slug==="home"?"":selected.slug}`} target="_blank" className="rounded-full border border-stone-300 px-4 py-2 text-sm hover:bg-stone-50">Open public page</a></div>
        </div>
      </div>
    </div>
  );
}
