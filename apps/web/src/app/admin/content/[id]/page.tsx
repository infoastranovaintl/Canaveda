import { can } from "@canaveda/auth";
import { isRole } from "@canaveda/domain";
import { Button, Container } from "@canaveda/ui";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ContentForm } from "@/components/admin/content/content-form";
import { requirePermission } from "@/lib/auth";
import { getContentPage } from "@/lib/content";

export const metadata: Metadata = {
  title: "Edit page",
};

export const dynamic = "force-dynamic";

export default async function EditContentPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await requirePermission("content:update");
  const role = isRole(session.user.role) ? session.user.role : null;
  const page = await getContentPage(id);

  if (!page) {
    notFound();
  }

  return (
    <Container className="max-w-4xl py-10 lg:py-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="mt-3 font-display text-4xl leading-tight">{page.title}</h1>
        </div>
        {page.status === "published" ? (
          <Button asChild variant="outline">
            <Link href={`/pages/${page.slug}`} target="_blank">
              View page
            </Link>
          </Button>
        ) : null}
      </div>
      <div className="mt-8">
        <ContentForm page={page} canPublish={role ? can(role, "content:publish") : false} />
      </div>
    </Container>
  );
}
