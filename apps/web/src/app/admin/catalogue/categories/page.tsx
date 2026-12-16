import { can } from "@canaveda/auth";
import { isRole } from "@canaveda/domain";
import { Container } from "@canaveda/ui";
import type { Metadata } from "next";

import { CategoryManager } from "@/components/admin/catalogue/category-manager";
import { requirePermission } from "@/lib/auth";
import { getCategoryList } from "@/lib/catalogue";

export const metadata: Metadata = {
  title: "Categories",
};

export const dynamic = "force-dynamic";

export default async function CategoriesPage() {
  const session = await requirePermission("products:read");
  const role = isRole(session.user.role) ? session.user.role : null;
  const canEdit = role ? can(role, "products:update") : false;
  const categories = await getCategoryList();

  return (
    <Container className="py-10 lg:py-14">
      <CategoryManager categories={categories} canEdit={canEdit} />
    </Container>
  );
}
