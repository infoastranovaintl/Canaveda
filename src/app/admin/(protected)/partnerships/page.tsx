import { bootstrapCms } from '@/lib/cms/bootstrap';
import { requireAdmin } from '@/lib/cms/auth';

export default async function Page() {
  bootstrapCms();
  await requireAdmin('dashboard');
  return (
    <div className="space-y-3">
      <p className="text-xs tracking-[0.2em] uppercase text-[#6b8f5e]">Admin</p>
      <h1 className="text-2xl sm:text-3xl font-semibold text-[#244a30]">Partnerships</h1>
      <div className="bg-white border border-stone-200 p-5 text-sm text-stone-700">
        <p>This module is scaffolded in the admin navigation. Core CMS foundation is active (DB, auth, media library, pages/products/inquiries/settings/activity logs).</p>
        <p className="mt-2 text-stone-500">Next pass: wire this section’s CRUD to the existing DB tables and connect public rendering fully.</p>
      </div>
    </div>
  );
}
