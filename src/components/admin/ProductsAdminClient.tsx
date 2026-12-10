"use client";
import { useState } from "react";
type Product = { id:string; name:string; slug:string; category:string; short_description:string; description:string; featured_image_id:string|null; image_url:string|null; applications_json:string; featured:number; status:string; seo_title:string; seo_description:string };
type Media = { id:string; title:string; url:string; alt_text:string };

export default function ProductsAdminClient({ products, media }: { products: Product[]; media: Media[] }) {
  const [items,setItems]=useState(products);
  const [sel,setSel]=useState(products[0]?.id||"");
  const s = items.find(p=>p.id===sel);
  const [msg,setMsg]=useState(""); const [err,setErr]=useState("");
  function set<K extends keyof Product>(k:K,v:Product[K]){ if(!s) return; setItems(prev=>prev.map(p=>p.id===s.id?{...p,[k]:v}:p)); }
  async function save(){ if(!s) return; setMsg(""); setErr(""); const apps = s.applications_json; let applications:string[]=[]; try{applications=JSON.parse(apps||"[]");}catch{applications=apps.split(",").map(x=>x.trim()).filter(Boolean);} 
    const r=await fetch(`/api/admin/products/${s.id}`,{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({...s,applications, featured: !!s.featured})}); const d=await r.json(); if(!r.ok){setErr(d.error||"Save failed");return;} setMsg("Product saved."); }
  if(!s) return <p className="text-sm text-stone-500">No products.</p>;
  let appsText=""; try{appsText=(JSON.parse(s.applications_json||"[]") as string[]).join(", ");}catch{appsText=s.applications_json||"";}
  return <div className="space-y-5"><div><p className="text-xs tracking-[0.2em] uppercase text-[#6b8f5e]">Catalog</p><h1 className="mt-1 text-2xl sm:text-3xl font-semibold text-[#244a30]">Products</h1><p className="mt-1 text-sm text-stone-600">Edit product content, status, and featured image.</p></div>
    {err&&<div className="border border-red-200 bg-red-50 text-red-700 px-3 py-2 text-sm">{err}</div>}{msg&&<div className="border border-green-200 bg-green-50 text-green-800 px-3 py-2 text-sm">{msg}</div>}
    <div className="grid lg:grid-cols-[280px_minmax(0,1fr)] gap-4">
      <div className="bg-white border border-stone-200 p-2 max-h-[75vh] overflow-auto">{items.map(p=>(<button key={p.id} onClick={()=>setSel(p.id)} className={`w-full text-left px-3 py-2 text-sm rounded-lg border-b border-stone-100 ${p.id===s.id?"bg-[#f1f6ee] text-[#244a30] font-medium":"hover:bg-stone-50"}`}><div className="truncate">{p.name}</div><div className="text-[11px] text-stone-500">{p.status} · {p.category}</div></button>))}</div>
      <div className="bg-white border border-stone-200 p-4 space-y-4">
        <div className="grid sm:grid-cols-2 gap-4"><label className="block"><span className="text-sm font-medium">Name</span><input value={s.name} onChange={e=>set("name",e.target.value)} className="mt-1 w-full border border-stone-300 px-3 py-2 text-sm"/></label>
        <label className="block"><span className="text-sm font-medium">Slug</span><input value={s.slug} onChange={e=>set("slug",e.target.value)} className="mt-1 w-full border border-stone-300 px-3 py-2 text-sm"/></label></div>
        <div className="grid sm:grid-cols-3 gap-4"><label className="block"><span className="text-sm font-medium">Category</span><input value={s.category} onChange={e=>set("category",e.target.value)} className="mt-1 w-full border border-stone-300 px-3 py-2 text-sm"/></label>
        <label className="block"><span className="text-sm font-medium">Status</span><select value={s.status} onChange={e=>set("status",e.target.value)} className="mt-1 w-full border border-stone-300 px-3 py-2 text-sm"><option value="published">Published</option><option value="draft">Draft</option></select></label>
        <label className="flex items-center gap-2 text-sm mt-7"><input type="checkbox" checked={!!s.featured} onChange={e=>set("featured", e.target.checked?1:0)} /> Featured</label></div>
        <label className="block"><span className="text-sm font-medium">Short description</span><textarea value={s.short_description} onChange={e=>set("short_description",e.target.value)} className="mt-1 w-full border border-stone-300 px-3 py-2 text-sm min-h-20"/></label>
        <label className="block"><span className="text-sm font-medium">Description</span><textarea value={s.description} onChange={e=>set("description",e.target.value)} className="mt-1 w-full border border-stone-300 px-3 py-2 text-sm min-h-28"/></label>
        <label className="block"><span className="text-sm font-medium">Applications (comma separated)</span><input value={appsText} onChange={e=>set("applications_json", JSON.stringify(e.target.value.split(",").map(x=>x.trim()).filter(Boolean)))} className="mt-1 w-full border border-stone-300 px-3 py-2 text-sm"/></label>
        <label className="block"><span className="text-sm font-medium">Featured image (Media Library)</span><select value={s.featured_image_id||""} onChange={e=>set("featured_image_id",e.target.value||null)} className="mt-1 w-full border border-stone-300 px-3 py-2 text-sm"><option value="">None</option>{media.map(m=><option key={m.id} value={m.id}>{m.title||m.url}</option>)}</select></label>
        {s.featured_image_id && (()=>{const m=media.find(x=>x.id===s.featured_image_id); return m? <img src={m.url} alt={m.alt_text||m.title} className="w-40 h-28 object-cover border bg-stone-100" />:null;})()}
        <div className="grid sm:grid-cols-2 gap-4"><label className="block"><span className="text-sm font-medium">SEO title</span><input value={s.seo_title||""} onChange={e=>set("seo_title",e.target.value)} className="mt-1 w-full border border-stone-300 px-3 py-2 text-sm"/></label><label className="block"><span className="text-sm font-medium">SEO description</span><input value={s.seo_description||""} onChange={e=>set("seo_description",e.target.value)} className="mt-1 w-full border border-stone-300 px-3 py-2 text-sm"/></label></div>
        <div className="flex gap-2"><button onClick={save} className="rounded-full bg-[#2f5a3a] text-white px-4 py-2 text-sm">Save product</button><a href={`/products/${s.slug}`} target="_blank" className="rounded-full border border-stone-300 px-4 py-2 text-sm">Open public</a></div>
      </div>
    </div>
  </div>;
}
