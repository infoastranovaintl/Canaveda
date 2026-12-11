export const runtime = "nodejs";
export const dynamic = "force-dynamic";
import Link from "next/link";
import Image from "next/image";
import { bootstrapCms } from "@/lib/cms/bootstrap";

export const metadata = { title: "Admin Login | Canaveda" };

export default async function AdminLoginPage({ searchParams }: { searchParams: Promise<{ error?: string; next?: string }> }) {
  await bootstrapCms();
  const sp = await searchParams;
  const next = sp.next || "/admin";
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f4f2ec] px-4 py-12">
      <div className="w-full max-w-md">
        <div className="rounded-[1.75rem] border border-[#173D2B]/10 bg-white p-7 shadow-[0_30px_60px_-40px_rgba(23,61,43,0.45)] sm:p-9">
          <div className="flex items-center gap-3">
            <Image src="/logo/canaveda-icon.png" alt="Canaveda" width={44} height={44} className="h-10 w-10 object-contain" />
            <div>
              <p className="text-[10px] tracking-[0.24em] uppercase text-[#6b8f5e]">Canaveda</p>
              <p className="font-heading text-sm font-semibold text-[#244a30]">Content Management</p>
            </div>
          </div>

          <h1 className="mt-7 font-heading text-3xl font-semibold text-[#244a30]">Admin Login</h1>
          <p className="mt-2 text-sm text-stone-600">Sign in to manage website content and media.</p>

          {sp.error && (
            <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              Invalid email or password.
            </div>
          )}

          <form action="/api/admin/login" method="post" className="mt-6 space-y-4">
            <input type="hidden" name="next" value={next} />
            <label className="block">
              <span className="text-sm font-medium text-stone-700">Email</span>
              <input
                name="email"
                type="email"
                required
                autoComplete="username"
                className="mt-1 w-full rounded-xl border border-stone-300 bg-[#FAF9F5] px-3 py-2.5 text-sm outline-none transition focus:border-[#2f5a3a] focus:ring-4 focus:ring-[#2f5a3a]/10"
              />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-stone-700">Password</span>
              <input
                name="password"
                type="password"
                required
                autoComplete="current-password"
                className="mt-1 w-full rounded-xl border border-stone-300 bg-[#FAF9F5] px-3 py-2.5 text-sm outline-none transition focus:border-[#2f5a3a] focus:ring-4 focus:ring-[#2f5a3a]/10"
              />
            </label>
            <button className="w-full rounded-full bg-[#2f5a3a] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#23462d]">
              Sign in
            </button>
          </form>
        </div>

        <p className="mt-5 text-center text-xs text-stone-500">
          <Link href="/" className="hover:text-[#244a30]">← Back to website</Link>
        </p>
      </div>
    </main>
  );
}
