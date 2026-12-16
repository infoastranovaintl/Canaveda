import { Container } from "@canaveda/ui";
import type { Metadata } from "next";
import Link from "next/link";

import { ProductForm } from "@/components/admin/catalogue/product-form";
import { requirePermission } from "@/lib/auth";
import { getCatalogueOptions } from "@/lib/catalogue";

export const metadata: Metadata = {
  title: "New product",
};

export const dynamic = "force-dynamic";

export default async function NewProductPage() {
  await requirePermission("products:create");
  const options = await getCatalogueOptions();

  return (
    <Container className="py-10 lg:py-14">
      <Link
        href="/admin/catalogue"
        className="text-sm text-muted-foreground underline-offset-4 hover:underline"
      >
        Back to products
      </Link>
      <div className="mt-6">
        <h1 className="mt-3 font-display text-4xl leading-tight sm:text-5xl">New product</h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Save the product as a draft, then open it to add variants and images before you activate
          it.
        </p>
      </div>
      <div className="mt-10 max-w-5xl">
        <ProductForm mode="create" options={options} canSave />
      </div>
    </Container>
  );
}
