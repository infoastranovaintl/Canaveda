export const dynamic = "force-dynamic";
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="section-pad bg-offwhite">
      <div className="container-shell max-w-2xl text-center">
        <h1 className="mt-4 font-heading text-5xl font-bold text-forest">Page not found</h1>
        <p className="mt-5 text-ink/70 leading-8">The page you are looking for may have been moved or does not exist. Explore Canaveda&apos;s natural-fiber platform instead.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Link href="/" className="btn-primary">Go Home</Link>
          <Link href="/products" className="btn-outline">View Products</Link>
        </div>
      </div>
    </div>
  );
}

