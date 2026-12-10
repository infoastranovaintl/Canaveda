"use client";
import { useMemo, useState } from "react";

type Media = { id:string; title:string; url:string; alt_text:string };
type Field = { key:string; label:string; type?:"text"|"textarea"|"select"|"number"|"checkbox"|"media"|"jsonlist"|"datetime"; options?:string[]; placeholder?:string; help?:string };
type Props = { entity:string; title:string; description?:string; items:any[]; media:Media[]; fields:Field[]; slugPrefix?:string; publicHref?:string };

function parseList(v:any){ if(Array.isArray(v)) return v.join(", "); if(typeof v==="string"){ try{const p=JSON.parse(v); return Array.isArray(p)?p.join(", "):v;}catch{return v;} } return ""; }
function toList(s:string){ return s.split(",").map(x=>x.trim()).filter(x=>x && x !== "[]" && x !== "null"); }
function parseJsonText(v:any){ if(typeof v==="string") return v; try{return JSON.stringify(v??[],null,2);}catch{return "[]";} }

export default function EntityAdminClient({entity,title,description,items:initial,media,fields,publicHref}:Props){
  const empty = useMemo(()=>{ const o:any={}; fields.forEach(f=>{o[f.key]=f.type==="checkbox"?false:(f.type==="jsonlist"?"": "");}); o.status=o.status??"draft"; return o; },[fields]);
  const [items,setItems]=useState<any[]>(initial);
  const [selectedId,setSelectedId]=useState<string>(initial[0]?.id||"");
  const selected = items.find(i=>i.id===selectedId) || null;
  const [draft,setDraft]=useState<any>(() => (selected ? normalize(selected) : { ...empty }));
  const [msg,setMsg]=useState(""); const [err,setErr]=useState(""); const [saving,setSaving]=useState(false);

  function pick(id:string){ setSelectedId(id); const it=items.find(i=>i.id===id); setDraft(it?{...normalize(it)}:{...empty}); setMsg(""); setErr(""); }
  function normalize(it:any){ const o={...it}; fields.forEach(f=>{ if(f.type==="jsonlist") o[f.key]=parseList(it[f.key]); if(f.type==="checkbox") o[f.key]=!!it[f.key]; if(f.type==="datetime" && o[f.key]) o[f.key]=String(o[f.key]).slice(0,16); }); return o; }
  function startNew(){ setSelectedId(""); setDraft({...empty,status:"draft"}); setMsg(""); setErr(""); }
  function set<K extends string>(k:K,v:any){ setDraft((p:any)=>({...p,[k]:v})); }

  async function save(){
    setSaving(true); setMsg(""); setErr("");
    const payload:any={...draft};
    fields.forEach(f=>{ if(f.type==="jsonlist") payload[f.key]=toList(String(payload[f.key]||"")); if(f.type==="number") payload[f.key]=Number(payload[f.key]||0); if(f.type==="checkbox") payload[f.key]=!!payload[f.key]; if(f.type==="datetime" && payload[f.key]) payload[f.key]=new Date(payload[f.key]).toISOString(); });
    const isNew = !payload.id;
    const url = isNew ? `/api/admin/entities/${entity}` : `/api/admin/entities/${entity}/${payload.id}`;
    const method = isNew ? "POST" : "PATCH";
    const r = await fetch(url,{method,headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});
    const d = await r.json().catch(()=>({}));
    setSaving(false);
    if(!r.ok){ setErr(d.error||"Save failed"); return; }
    const item = normalize(d.item);
    setItems(prev=>{ const idx=prev.findIndex(x=>x.id===item.id); if(idx>=0){ const n=[...prev]; n[idx]=item; return n; } return [item,...prev]; });
    setSelectedId(item.id); setDraft(item); setMsg("Saved.");
  }

  async function remove(){
    if(!draft?.id) return;
    if(!confirm("Delete this item?")) return;
    const r = await fetch(`/api/admin/entities/${entity}/${draft.id}`,{method:"DELETE"});
    const d=await r.json().catch(()=>({}));
    if(!r.ok){ setErr(d.error||"Delete failed"); return; }
    const next = items.filter(i=>i.id!==draft.id); setItems(next); setSelectedId(next[0]?.id||""); setDraft(next[0]?normalize(next[0]):{...empty}); setMsg("Deleted.");
  }

  return <div className="space-y-5">
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div><p className="text-xs tracking-[0.2em] uppercase text-[#6b8f5e]">Content</p><h1 className="mt-1 text-2xl sm:text-3xl font-semibold text-[#244a30]">{title}</h1>{description&&<p className="mt-1 text-sm text-stone-600">{description}</p>}</div>
      <button onClick={startNew} className="rounded-full bg-[#2f5a3a] text-white px-4 py-2 text-sm">New item</button>
    </div>
    {err && <div className="border border-red-200 bg-red-50 text-red-700 px-3 py-2 text-sm">{err}</div>}
    {msg && <div className="border border-green-200 bg-green-50 text-green-800 px-3 py-2 text-sm">{msg}</div>}
    <div className="grid lg:grid-cols-[280px_minmax(0,1fr)] gap-4">
      <div className="bg-white border border-stone-200 p-2 max-h-[75vh] overflow-auto">
        {items.map((it:any)=>(<button key={it.id} onClick={()=>pick(it.id)} className={`w-full text-left px-3 py-2 text-sm rounded-lg border-b border-stone-100 ${it.id===selectedId?"bg-[#f1f6ee] text-[#244a30] font-medium":"hover:bg-stone-50"}`}>
          <div className="truncate">{it.name||it.title||it.label||it.id}</div>
          <div className="text-[11px] text-stone-500 truncate">{it.status ? it.status : (it.location||"")} {it.slug?`· /${it.slug}`:""}</div>
        </button>))}
        {items.length===0 && <p className="p-3 text-sm text-stone-500">No items yet.</p>}
      </div>
      <div className="bg-white border border-stone-200 p-4 space-y-4">
        <div className="grid sm:grid-cols-2 gap-4">
          {fields.map(f=>{
            const v = draft?.[f.key] ?? (f.type==="checkbox"?false:"");
            if(f.type==="textarea") return <label key={f.key} className="block sm:col-span-2"><span className="text-sm font-medium text-stone-700">{f.label}</span><textarea value={v} onChange={e=>set(f.key,e.target.value)} placeholder={f.placeholder} className="mt-1 w-full border border-stone-300 px-3 py-2 text-sm min-h-28" />{f.help&&<span className="text-xs text-stone-500">{f.help}</span>}</label>;
            if(f.type==="select") return <label key={f.key} className="block"><span className="text-sm font-medium text-stone-700">{f.label}</span><select value={v} onChange={e=>set(f.key,e.target.value)} className="mt-1 w-full border border-stone-300 px-3 py-2 text-sm">{(f.options||[]).map(o=><option key={o} value={o}>{o}</option>)}</select></label>;
            if(f.type==="checkbox") return <label key={f.key} className="flex items-center gap-2 text-sm pt-7"><input type="checkbox" checked={!!v} onChange={e=>set(f.key,e.target.checked)} /> {f.label}</label>;
            if(f.type==="media") return <label key={f.key} className="block sm:col-span-2"><span className="text-sm font-medium text-stone-700">{f.label}</span><select value={v||""} onChange={e=>set(f.key,e.target.value||null)} className="mt-1 w-full border border-stone-300 px-3 py-2 text-sm"><option value="">None</option>{media.map(m=><option key={m.id} value={m.id}>{m.title||m.url}</option>)}</select>{v && (()=>{const m=media.find(x=>x.id===v); return m? <div className="mt-2 flex items-center gap-3"><img src={m.url} alt={m.alt_text||m.title} className="w-28 h-20 object-cover border bg-stone-100"/><span className="text-xs text-stone-500">{m.title}</span></div>:null;})()}</label>;
            return <label key={f.key} className="block"><span className="text-sm font-medium text-stone-700">{f.label}</span><input type={f.type==="number"?"number":f.type==="datetime"?"datetime-local":"text"} value={v} onChange={e=>set(f.key,e.target.value)} placeholder={f.placeholder} className="mt-1 w-full border border-stone-300 px-3 py-2 text-sm" />{f.help&&<span className="text-xs text-stone-500">{f.help}</span>}</label>;
          })}
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={save} disabled={saving} className="rounded-full bg-[#2f5a3a] text-white px-4 py-2 text-sm disabled:opacity-50">{saving?"Saving...":"Save"}</button>
          {draft?.id && <button onClick={remove} className="rounded-full border border-red-300 text-red-700 px-4 py-2 text-sm">Delete</button>}
          {draft?.id && publicHref && <a href={publicHref.replace("{slug}", String(draft.slug || ""))} target="_blank" className="rounded-full border border-stone-300 px-4 py-2 text-sm">Open public</a>}
        </div>
      </div>
    </div>
  </div>;
}
