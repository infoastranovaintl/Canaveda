import { can } from "@canaveda/auth";
import { isRole } from "@canaveda/domain";
import { Container } from "@canaveda/ui";
import type { Metadata } from "next";

import { ContentForm } from "@/components/admin/content/content-form";
import { requirePermission } from "@/lib/auth";

export const metadata: Metadata = {
  title: "New page",
};

export const dynamic = "force-dynamic";

export default async function NewContentPage() {
  const session = await requirePermission("content:create");
  const role = isRole(session.user.role) ? session.user.role : null;

  return (
    <Container className="max-w-4xl py-10 lg:py-14">
      <h1 className="mt-3 font-display text-4xl leading-tight">New page</h1>
      <div className="mt-8">
        <ContentForm canPublish={role ? can(role, "content:publish") : false} />
      </div>
    </Container>
  );
}
