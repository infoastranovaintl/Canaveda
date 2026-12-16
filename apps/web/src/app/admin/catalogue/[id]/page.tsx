import { can } from "@canaveda/auth";
import { isRole } from "@canaveda/domain";
import { Badge, Container } from "@canaveda/ui";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ProductForm } from "@/components/admin/catalogue/product-form";
import { VariantsEditor } from "@/components/admin/catalogue/variants-editor";
import { requirePermission } from "@/lib/auth";
import { getCatalogueOptions, getProductForEdit } from "@/lib/catalogue";

export const metadata: Metadata = {
  title: "Edit product",
};

export const dynamic = "force-dynamic";

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await requirePermission("products:read");
  const role = isRole(session.user.role) ? session.user.role : null;
  const canUpdate = role ? can(role, "products:update") : false;
  const [product, options] = await Promise.all([getProductForEdit(id), getCatalogueOptions()]);

  if (!product) {
    notFound();
  }

  return (
    <Container className="py-10 lg:py-14">
      <Link
        href="/admin/catalogue"
        className="text-sm text-muted-foreground underline-offset-4 hover:underline"
      >
        Back to products
      </Link>
      <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="mt-3 font-display text-4xl leading-tight sm:text-5xl">{product.name}</h1>
          <p className="mt-2 text-sm text-muted-foreground">/{product.slug}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge variant={product.status === "active" ? "success" : "outline"}>
            {product.status}
          </Badge>
          {product.featured ? <Badge variant="accent">Featured</Badge> : null}
        </div>
      </div>

      <div className="mt-10 grid gap-10">
        <ProductForm mode="edit" product={product} options={options} canSave={canUpdate} />
        <VariantsEditor productId={product.id} variants={product.variants} canEdit={canUpdate} />
      </div>
    </Container>
  );
}
