export const dynamic = "force-dynamic";
export const runtime = "nodejs";
import Link from "next/link";
import { bootstrapCms } from "@/lib/cms/bootstrap";
import { requireSetting } from "@/lib/cms/content";

export default async function NotFound() {
  await bootstrapCms();
  const copy = await requireSetting<any>("notFound");
  return (
    <div className="section-pad bg-offwhite">
      <div className="container-shell max-w-2xl text-center">
        <h1 className="mt-4 font-heading text-5xl font-bold text-forest">{copy.title}</h1>
        <p className="mt-5 text-ink/70 leading-8">{copy.body}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Link href="/" className="btn-primary">{copy.homeLabel}</Link>
          <Link href="/products" className="btn-outline">{copy.productsLabel}</Link>
        </div>
      </div>
    </div>
  );
}
