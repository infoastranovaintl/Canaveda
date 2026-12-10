"use client";
import { useState } from "react";
export default function UsersAdminClient({ users }: { users:any[] }) {
  const [items,setItems]=useState(users); const [sel,setSel]=useState(users[0]?.id||""); const s=items.find(i=>i.id===sel)||null;
  const [form,setForm]=useState<any>(s?{name:s.name,email:s.email,role:s.role,is_active:!!s.is_active,password:""}:{name:"",email:"",role:"EDITOR",is_active:true,password:""});
  const [msg,setMsg]=useState("");const [err,setErr]=useState("");
  function select(id:string){const it=items.find(i=>i.id===id); setSel(id); setForm(it?{name:it.name,email:it.email,role:it.role,is_active:!!it.is_active,password:""}:{name:"",email:"",role:"EDITOR",is_active:true,password:""});setMsg("");setErr("");}
  function newUser(){setSel("");setForm({name:"",email:"",role:"EDITOR",is_active:true,password:""});setMsg("");setErr("");}
  async function save(){setMsg("");setErr(""); const isNew=!sel; const url=isNew?"/api/admin/users":`/api/admin/users/${sel}`; const method=isNew?"POST":"PATCH"; const body=isNew?form:{name:form.name,role:form.role,is_active:form.is_active,...(form.password?{password:form.password}:{})};
    const r=await fetch(url,{method,headers:{"Content-Type":"application/json"},body:JSON.stringify(body)}); const d=await r.json(); if(!r.ok){setErr(d.error||"Save failed");return;}
    const u=d.item; setItems(prev=>{const idx=prev.findIndex(x=>x.id===u.id); if(idx>=0){const n=[...prev];n[idx]=u;return n;}return [u,...prev];}); setSel(u.id); setForm({...u,password:""}); setMsg("Saved.");
  }
  return <div className="space-y-5"><div className="flex items-end justify-between"><div><p className="text-xs tracking-[0.2em] uppercase text-[#6b8f5e]">RBAC</p><h1 className="mt-1 text-2xl sm:text-3xl font-semibold text-[#244a30]">Users</h1><p className="mt-1 text-sm text-stone-600">Create editors/content admins and manage roles.</p></div><button onClick={newUser} className="rounded-full bg-[#2f5a3a] text-white px-4 py-2 text-sm">New user</button></div>
    {err&&<div className="border border-red-200 bg-red-50 text-red-700 px-3 py-2 text-sm">{err}</div>}{msg&&<div className="border border-green-200 bg-green-50 text-green-800 px-3 py-2 text-sm">{msg}</div>}
    <div className="grid lg:grid-cols-[300px_minmax(0,1fr)] gap-4"><div className="bg-white border border-stone-200 p-2">{items.map(u=><button key={u.id} onClick={()=>select(u.id)} className={`w-full text-left px-3 py-2 text-sm rounded-lg border-b border-stone-100 ${sel===u.id?"bg-[#f1f6ee] font-medium":""}`}><div className="truncate">{u.name}</div><div className="text-[11px] text-stone-500">{u.email} · {u.role}</div></button>)}</div>
      <div className="bg-white border border-stone-200 p-4 space-y-4"><div className="grid sm:grid-cols-2 gap-4">
        <label className="block text-sm"><span className="font-medium">Name</span><input value={form.name||""} onChange={e=>setForm({...form,name:e.target.value})} className="mt-1 w-full border border-stone-300 px-3 py-2"/></label>
        <label className="block text-sm"><span className="font-medium">Email</span><input type="email" disabled={!sel} value={form.email||""} onChange={e=>setForm({...form,email:e.target.value})} className="mt-1 w-full border border-stone-300 px-3 py-2 disabled:bg-stone-100"/></label>
      </div><div className="grid sm:grid-cols-3 gap-4">
        <label className="block text-sm"><span className="font-medium">Role</span><select value={form.role||"EDITOR"} onChange={e=>setForm({...form,role:e.target.value})} className="mt-1 w-full border border-stone-300 px-3 py-2"><option value="EDITOR">Editor</option><option value="CONTENT_ADMIN">Content Admin</option><option value="SUPER_ADMIN">Super Admin</option></select></label>
        <label className="flex items-center gap-2 text-sm pt-7"><input type="checkbox" checked={!!form.is_active} onChange={e=>setForm({...form,is_active:e.target.checked})}/> Active</label>
        <label className="block text-sm"><span className="font-medium">{sel?"New password (optional)":"Password"}</span><input type="password" value={form.password||""} onChange={e=>setForm({...form,password:e.target.value})} className="mt-1 w-full border border-stone-300 px-3 py-2"/></label>
      </div><button onClick={save} className="rounded-full bg-[#2f5a3a] text-white px-4 py-2 text-sm">Save user</button></div>
    </div>
  </div>;
}
