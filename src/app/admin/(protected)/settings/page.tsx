export const runtime = "nodejs";
import { bootstrapCms } from "@/lib/cms/bootstrap";

export const dynamic = "force-dynamic";
import { requireAdmin } from "@/lib/cms/auth";
import { getSetting, setSetting } from "@/lib/cms/repo";
import { revalidatePath } from "next/cache";

async function saveSettings(formData: FormData) {
  "use server";
  await bootstrapCms();
  await requireAdmin("settings");
  const site = await getSetting("site", {} as any);
  const next = {
    ...site,
    name: String(formData.get("name")||site.name||"Canaveda"),
    tagline: String(formData.get("tagline")||site.tagline||""),
    description: String(formData.get("description")||site.description||""),
    email: String(formData.get("email")||site.email||""),
    phone: String(formData.get("phone")||site.phone||""),
    address: String(formData.get("address")||site.address||""),
  };
  await setSetting("site", next);
  revalidatePath("/");
}

export default async function AdminSettings() {
  await bootstrapCms();
  await requireAdmin("settings");
  const site = await getSetting("site", {name:"Canaveda",tagline:"",description:"",email:"",phone:"",address:""} as any);
  return <div className="space-y-5 max-w-3xl">
    <div><p className="text-xs tracking-[0.2em] uppercase text-[#6b8f5e]">Settings</p><h1 className="mt-1 text-2xl sm:text-3xl font-semibold text-[#244a30]">Site Settings</h1><p className="mt-1 text-sm text-stone-600">Core company/site details used by public pages.</p></div>
    <form action={saveSettings} className="bg-white border border-stone-200 p-4 space-y-4">
      <label className="block text-sm"><span className="font-medium">Site name</span><input name="name" defaultValue={site.name} className="mt-1 w-full border border-stone-300 px-3 py-2" /></label>
      <label className="block text-sm"><span className="font-medium">Tagline</span><input name="tagline" defaultValue={site.tagline} className="mt-1 w-full border border-stone-300 px-3 py-2" /></label>
      <label className="block text-sm"><span className="font-medium">Description</span><textarea name="description" defaultValue={site.description} className="mt-1 w-full border border-stone-300 px-3 py-2 min-h-28" /></label>
      <div className="grid sm:grid-cols-2 gap-4">
        <label className="block text-sm"><span className="font-medium">Email</span><input name="email" defaultValue={site.email} className="mt-1 w-full border border-stone-300 px-3 py-2" /></label>
        <label className="block text-sm"><span className="font-medium">Phone</span><input name="phone" defaultValue={site.phone} className="mt-1 w-full border border-stone-300 px-3 py-2" /></label>
      </div>
      <label className="block text-sm"><span className="font-medium">Address</span><input name="address" defaultValue={site.address} className="mt-1 w-full border border-stone-300 px-3 py-2" /></label>
      <button className="rounded-full bg-[#2f5a3a] text-white px-4 py-2 text-sm">Save settings</button>
    </form>
    <div className="bg-amber-50 border border-amber-200 p-4 text-sm text-amber-900">
      <p className="font-medium">Storage / security note</p>
      <p className="mt-1">This deployment stores content in Neon PostgreSQL and media in Vercel Blob. Ensure `DATABASE_URL` and `VERCEL_BLOB_TOKEN` are set in your Vercel project environment variables, along with a strong `AUTH_SECRET`.</p>
    </div>
  </div>;
}


