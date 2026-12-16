import { can } from "@canaveda/auth";
import { isRole } from "@canaveda/domain";
import { Container } from "@canaveda/ui";
import type { Metadata } from "next";

import { CollectionManager } from "@/components/admin/catalogue/collection-manager";
import { requirePermission } from "@/lib/auth";
import { getCollectionList } from "@/lib/catalogue";

export const metadata: Metadata = {
  title: "Collections",
};

export const dynamic = "force-dynamic";

export default async function CollectionsPage() {
  const session = await requirePermission("products:read");
  const role = isRole(session.user.role) ? session.user.role : null;
  const canCreate = role ? can(role, "products:create") || can(role, "content:create") : false;
  const canEdit = role ? can(role, "products:update") || can(role, "content:update") : false;
  const canPublish = role ? can(role, "content:publish") : false;
  const collections = await getCollectionList();

  return (
    <Container className="py-10 lg:py-14">
      <CollectionManager
        collections={collections}
        canCreate={canCreate}
        canEdit={canEdit}
        canPublish={canPublish}
      />
    </Container>
  );
}
