"use client";
import { useEffect, useMemo, useState } from "react";

type Media = { id:string; title:string; alt_text:string; description:string; category:string; tags:string; url:string; original_name:string; mime_type:string; file_size:number; created_at:string; usage_count:number; storage_driver:string };

export default function MediaLibraryClient() {
  const [items, setItems] = useState<Media[]>([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [selected, setSelected] = useState<Media | null>(null);
  const [usage, setUsage] = useState<any[]>([]);
  const [uploading, setUploading] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [form, setForm] = useState({ title:"", alt_text:"", description:"", category:"general", tags:"" });

  async function load() {
    setLoading(true);
    const r = await fetch(`/api/admin/media?q=${encodeURIComponent(q)}`);
    const d = await r.json();
    setItems(d.items || []);
    setLoading(false);
  }
  useEffect(() => { load(); }, []); // eslint-disable-line

  async function search(e: React.FormEvent) { e.preventDefault(); await load(); }

  async function upload(e: React.FormEvent) {
    e.preventDefault();
    if (!file) return;
    setUploading(true); setError(""); setNotice("");
    const fd = new FormData();
    fd.append("file", file);
    Object.entries(form).forEach(([k,v]) => fd.append(k, v));
    const r = await fetch("/api/admin/media", { method:"POST", body: fd });
    const d = await r.json();
    setUploading(false);
    if (!r.ok) { setError(d.error || "Upload failed"); return; }
    setNotice("Image uploaded.");
    setFile(null); setForm({ title:"", alt_text:"", description:"", category:"general", tags:"" });
    await load();
  }

  async function select(item: Media) {
    setSelected(item); setError(""); setNotice(""); setUsage([]);
    const r = await fetch(`/api/admin/media/${item.id}/usage`);
    const d = await r.json();
    if (r.ok) setUsage(d.usage || []);
  }

  async function saveMeta() {
    if (!selected) return;
    setError(""); setNotice("");
    const tagsValue = (() => { try { const p = JSON.parse(selected.tags || "[]"); return Array.isArray(p) ? p : String(selected.tags||"").split(",").map(s=>s.trim()).filter(Boolean); } catch { return String(selected.tags||"").split(",").map(s=>s.trim()).filter(Boolean); } })();
    const r = await fetch(`/api/admin/media/${selected.id}`, { method:"PATCH", headers:{"Content-Type":"application/json"}, body: JSON.stringify({ title:selected.title, alt_text:selected.alt_text, description:selected.description, category:selected.category, tags: tagsValue }) });
    const d = await r.json();
    if (!r.ok) { setError(d.error || "Save failed"); return; }
    setNotice("Media details saved.");
    await load();
    setSelected(d.item);
  }

  async function replaceFile(ev: React.ChangeEvent<HTMLInputElement>) {
    if (!selected || !ev.target.files?.[0]) return;
    setError(""); setNotice("");
    const fd = new FormData(); fd.append("file", ev.target.files[0]);
    const r = await fetch(`/api/admin/media/${selected.id}/replace`, { method:"POST", body: fd });
    const d = await r.json();
    if (!r.ok) { setError(d.error || "Replace failed"); return; }
    setNotice("Image replaced. Existing references still point to this media record.");
    setSelected(d.item); await load();
  }

  async function remove() {
    if (!selected) return;
    if (!confirm("Delete this image? This is blocked when the image is in use.")) return;
    const r = await fetch(`/api/admin/media/${selected.id}`, { method:"DELETE" });
    const d = await r.json();
    if (!r.ok) { setError(d.error || "Delete failed"); return; }
    setNotice("Image deleted."); setSelected(null); setUsage([]); await load();
  }

  const totalSize = useMemo(()=>items.reduce((a,b)=>a+(b.file_size||0),0),[items]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs tracking-[0.2em] uppercase text-[#6b8f5e]">Media</p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-semibold text-[#244a30]">Media Library</h1>
          <p className="mt-1 text-sm text-stone-600">Upload, organize, replace, and track image usage across the website. {items.length} items · {(totalSize/1024/1024).toFixed(2)} MB</p>
        </div>
      </div>

      {error && <div className="border border-red-200 bg-red-50 text-red-700 px-3 py-2 text-sm">{error}</div>}
      {notice && <div className="border border-green-200 bg-green-50 text-green-800 px-3 py-2 text-sm">{notice}</div>}

      <div className="grid lg:grid-cols-[340px_minmax(0,1fr)] gap-4">
        <section className="bg-white border border-stone-200 p-4 space-y-4 self-start">
          <h2 className="font-semibold text-[#244a30]">Upload Image</h2>
          <form onSubmit={upload} className="space-y-3">
            <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" onChange={e=>setFile(e.target.files?.[0]||null)} className="block w-full text-sm" />
            <input value={form.title} onChange={e=>setForm({...form,title:e.target.value})} placeholder="Title" className="w-full border border-stone-300 px-3 py-2 text-sm" />
            <input value={form.alt_text} onChange={e=>setForm({...form,alt_text:e.target.value})} placeholder="Alt text" className="w-full border border-stone-300 px-3 py-2 text-sm" />
            <input value={form.category} onChange={e=>setForm({...form,category:e.target.value})} placeholder="Category (products/pages/news...)" className="w-full border border-stone-300 px-3 py-2 text-sm" />
            <input value={form.tags} onChange={e=>setForm({...form,tags:e.target.value})} placeholder="Tags (comma separated)" className="w-full border border-stone-300 px-3 py-2 text-sm" />
            <textarea value={form.description} onChange={e=>setForm({...form,description:e.target.value})} placeholder="Description" className="w-full border border-stone-300 px-3 py-2 text-sm min-h-20" />
            <button disabled={!file || uploading} className="rounded-full bg-[#2f5a3a] text-white px-4 py-2 text-sm disabled:opacity-50">{uploading?"Uploading...":"Upload"}</button>
          </form>

          {selected && (
            <div className="border-t pt-4 space-y-3">
              <h2 className="font-semibold text-[#244a30]">Selected Media</h2>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={selected.url} alt={selected.alt_text || selected.title} className="w-full aspect-video object-cover bg-stone-100 border" />
              <div className="text-xs text-stone-500 space-y-1">
                <div><span className="font-medium text-stone-700">File:</span> {selected.original_name}</div>
                <div><span className="font-medium text-stone-700">Type:</span> {selected.mime_type} · {(selected.file_size/1024).toFixed(1)} KB</div>
                <div><span className="font-medium text-stone-700">Storage:</span> {selected.storage_driver}</div>
                <div><span className="font-medium text-stone-700">Used in:</span> {selected.usage_count} place(s)</div>
              </div>
              <input value={selected.title} onChange={e=>setSelected({...selected,title:e.target.value})} className="w-full border border-stone-300 px-3 py-2 text-sm" placeholder="Title" />
              <input value={selected.alt_text} onChange={e=>setSelected({...selected,alt_text:e.target.value})} className="w-full border border-stone-300 px-3 py-2 text-sm" placeholder="Alt text" />
              <input value={selected.category} onChange={e=>setSelected({...selected,category:e.target.value})} className="w-full border border-stone-300 px-3 py-2 text-sm" placeholder="Category" />
              <input value={Array.isArray((selected as any).tagsParsed)?(selected as any).tagsParsed.join(", "): (()=>{
                try{const t=JSON.parse(selected.tags||"[]"); return Array.isArray(t)?t.join(", "):"";}catch{return String(selected.tags||"");}
              })()} onChange={e=>setSelected({...selected,tags: JSON.stringify(e.target.value.split(",").map(s=>s.trim()).filter(Boolean))})} className="w-full border border-stone-300 px-3 py-2 text-sm" placeholder="Tags" />
              <textarea value={selected.description} onChange={e=>setSelected({...selected,description:e.target.value})} className="w-full border border-stone-300 px-3 py-2 text-sm min-h-20" placeholder="Description" />
              <div className="flex flex-wrap gap-2">
                <button onClick={saveMeta} className="rounded-full bg-[#2f5a3a] text-white px-3 py-2 text-sm">Save details</button>
                <label className="rounded-full border border-stone-300 px-3 py-2 text-sm cursor-pointer hover:bg-stone-50">Replace file<input type="file" accept="image/jpeg,image/png,image/webp,image/avif" className="hidden" onChange={replaceFile} /></label>
                <button onClick={remove} className="rounded-full border border-red-300 text-red-700 px-3 py-2 text-sm hover:bg-red-50">Delete</button>
              </div>
              <div>
                <p className="text-sm font-medium text-stone-800">Usage references</p>
                <div className="mt-2 space-y-1 max-h-40 overflow-auto">
                  {usage.length === 0 && <p className="text-xs text-stone-500">No tracked usage. (Static/legacy refs may be untracked until migrated.)</p>}
                  {usage.map((u:any)=> (
                    <div key={u.id} className="text-xs border border-stone-100 px-2 py-1.5 bg-stone-50">
                      <span className="font-medium">{u.entity_type}</span> · {u.field} · <span className="text-stone-500">{u.entity_id}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </section>

        <section className="bg-white border border-stone-200 p-4">
          <form onSubmit={search} className="flex gap-2 mb-4">
            <input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search by name, alt text, title, tag..." className="flex-1 border border-stone-300 px-3 py-2 text-sm" />
            <button className="rounded-full border border-stone-300 px-4 py-2 text-sm hover:bg-stone-50">Search</button>
            <button type="button" onClick={()=>{setQ(""); setTimeout(load,0);}} className="rounded-full border border-stone-300 px-3 py-2 text-sm hover:bg-stone-50">Reset</button>
          </form>
          {loading ? <p className="text-sm text-stone-500">Loading...</p> : (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
              {items.map(item => (
                <button key={item.id} onClick={()=>select(item)} className={`text-left overflow-hidden rounded-xl border ${selected?.id===item.id?"border-[#2f5a3a] ring-1 ring-[#2f5a3a]":"border-stone-200 hover:border-stone-400"} bg-white`}>
                  <div className="aspect-[4/3] bg-stone-100 overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={item.url} alt={item.alt_text || item.title} className="w-full h-full object-cover" loading="lazy" />
                  </div>
                  <div className="p-2">
                    <p className="text-xs font-medium text-stone-800 truncate">{item.title || item.original_name}</p>
                    <p className="text-[11px] text-stone-500 truncate">{item.category} · used {item.usage_count}</p>
                  </div>
                </button>
              ))}
              {items.length===0 && <p className="text-sm text-stone-500 col-span-full">No media found.</p>}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

