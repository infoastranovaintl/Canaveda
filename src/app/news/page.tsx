import type { Metadata } from "next";
import { Suspense } from "react";
import { NewsBrowser } from "./NewsBrowser";
import { bootstrapCms } from "@/lib/cms/bootstrap";
import { listNews } from "@/lib/cms/repo";
export const runtime = "nodejs"; export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "News & Research", description: "Canaveda insights on natural fibers, material innovation, research and industry developments." };
export default async function NewsPage() {
  await bootstrapCms();
  const articles = (await listNews(true));
  const categories = ["All", ...Array.from(new Set(articles.map((a:any)=>a.category)))];
  return <Suspense fallback={<div className="section-pad container-shell">Loading...</div>}><NewsBrowser articles={articles as any} categories={categories as any} /></Suspense>;
}
