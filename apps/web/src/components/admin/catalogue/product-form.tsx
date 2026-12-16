"use client";

import { slugify } from "@canaveda/domain";
import { productInputSchema } from "@canaveda/validation";
import {
  Alert,
  AlertDescription,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Checkbox,
  Field,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Switch,
  Textarea,
} from "@canaveda/ui";
import { Check } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { saveProduct } from "@/app/admin/catalogue/actions";
import type { CatalogueOptions, ProductEditorData, ProductStatus } from "@/lib/catalogue-types";

type FormValues = {
  name: string;
  slug: string;
  subtitle: string;
  description: string;
  composition: string;
  careInstructions: string;
  countryOfOrigin: string;
  categoryId: string;
  status: ProductStatus;
  featured: boolean;
  seoTitle: string;
  seoDescription: string;
};

interface ProductFormProps {
  mode: "create" | "edit";
  product?: ProductEditorData;
  options: CatalogueOptions;
  canSave: boolean;
}

export function ProductForm({ mode, product, options, canSave }: ProductFormProps) {
  const router = useRouter();
  const [values, setValues] = useState<FormValues>({
    name: product?.name ?? "",
    slug: product?.slug ?? "",
    subtitle: product?.subtitle ?? "",
    description: product?.description ?? "",
    composition: product?.composition ?? "",
    careInstructions: product?.careInstructions ?? "",
    countryOfOrigin: product?.countryOfOrigin ?? "",
    categoryId: product?.categoryId ?? "none",
    status: product?.status ?? "draft",
    featured: product?.featured ?? false,
    seoTitle: product?.seoTitle ?? "",
    seoDescription: product?.seoDescription ?? "",
  });
  const [materialIds, setMaterialIds] = useState<string[]>(product?.materialIds ?? []);
  const [collectionIds, setCollectionIds] = useState<string[]>(product?.collectionIds ?? []);
  const [mediaIds, setMediaIds] = useState<string[]>(product?.mediaIds ?? []);
  const [slugTouched, setSlugTouched] = useState(Boolean(product));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  function setField<K extends keyof FormValues>(key: K, value: FormValues[K]) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  function toggleId(
    setter: React.Dispatch<React.SetStateAction<string[]>>,
    id: string,
    checked: boolean,
  ) {
    setter((current) =>
      checked
        ? [...current.filter((entry) => entry !== id), id]
        : current.filter((entry) => entry !== id),
    );
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setNotice(null);
    setFieldErrors({});

    const payload = {
      id: product?.id,
      name: values.name,
      slug: values.slug,
      subtitle: values.subtitle,
      description: values.description,
      composition: values.composition,
      careInstructions: values.careInstructions,
      countryOfOrigin: values.countryOfOrigin,
      categoryId: values.categoryId === "none" ? null : values.categoryId,
      status: values.status,
      featured: values.featured,
      seoTitle: values.seoTitle,
      seoDescription: values.seoDescription,
      materialIds,
      collectionIds,
      mediaIds,
    };
    const parsed = productInputSchema.safeParse(payload);

    if (!parsed.success) {
      const errors: Record<string, string> = {};

      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "form");

        if (!errors[key]) {
          errors[key] = issue.message;
        }
      }

      setFieldErrors(errors);
      setError("Check the marked fields and try again.");
      return;
    }

    setSaving(true);

    try {
      const result = await saveProduct(parsed.data);

      if (!result.ok) {
        setError(result.error);
        return;
      }

      if (mode === "create") {
        router.push(`/admin/catalogue/${result.data.id}`);
        return;
      }

      setNotice("Product saved.");
      router.refresh();
    } catch {
      setError("The product could not be saved. Check the connection and try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit}>
      {!canSave ? (
        <Alert className="mb-6">
          <AlertDescription>Your role can view this product but not change it.</AlertDescription>
        </Alert>
      ) : null}

      {error ? (
        <Alert variant="danger" className="mb-6">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : null}

      {notice ? (
        <Alert variant="success" className="mb-6">
          <AlertDescription>{notice}</AlertDescription>
        </Alert>
      ) : null}

      <fieldset disabled={!canSave || saving} className="m-0 grid gap-6 border-0 p-0">
        <Card>
          <CardHeader>
            <CardTitle>Product details</CardTitle>
            <CardDescription>
              The name, story and material facts shown to customers.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field id="product-name" label="Name" error={fieldErrors.name} required>
                <Input
                  value={values.name}
                  maxLength={160}
                  onChange={(event) => {
                    const name = event.target.value;
                    setField("name", name);

                    if (!slugTouched) {
                      setField("slug", slugify(name));
                    }
                  }}
                />
              </Field>

              <Field
                id="product-slug"
                label="Slug"
                hint="The public URL path. Leave empty to build one from the name."
                error={fieldErrors.slug}
                required
              >
                <Input
                  value={values.slug}
                  maxLength={90}
                  placeholder="natural-hemp-cloth"
                  onChange={(event) => {
                    setSlugTouched(true);
                    setField("slug", event.target.value);
                  }}
                  onBlur={() => {
                    if (!values.slug.trim()) {
                      setField("slug", slugify(values.name));
                    }
                  }}
                />
              </Field>
            </div>

            <Field id="product-subtitle" label="Subtitle" error={fieldErrors.subtitle}>
              <Input
                value={values.subtitle}
                maxLength={200}
                placeholder="A short line for the product card"
                onChange={(event) => setField("subtitle", event.target.value)}
              />
            </Field>

            <Field id="product-description" label="Description" error={fieldErrors.description}>
              <Textarea
                value={values.description}
                rows={6}
                maxLength={6000}
                placeholder="Describe the product without unverified claims."
                onChange={(event) => setField("description", event.target.value)}
              />
            </Field>

            <div className="grid gap-5 sm:grid-cols-2">
              <Field
                id="product-composition"
                label="Composition"
                hint="Use only confirmed fibre content."
                error={fieldErrors.composition}
              >
                <Textarea
                  value={values.composition}
                  rows={4}
                  maxLength={3000}
                  onChange={(event) => setField("composition", event.target.value)}
                />
              </Field>

              <Field
                id="product-care"
                label="Care instructions"
                error={fieldErrors.careInstructions}
              >
                <Textarea
                  value={values.careInstructions}
                  rows={4}
                  maxLength={3000}
                  onChange={(event) => setField("careInstructions", event.target.value)}
                />
              </Field>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <Field
                id="product-country"
                label="Country of origin"
                hint="Two-letter ISO code, for example NP."
                error={fieldErrors.countryOfOrigin}
              >
                <Input
                  value={values.countryOfOrigin}
                  maxLength={2}
                  className="uppercase"
                  onChange={(event) =>
                    setField("countryOfOrigin", event.target.value.toUpperCase())
                  }
                />
              </Field>

              <div className="grid gap-2">
                <Label htmlFor="product-category">Category</Label>
                <Select
                  value={values.categoryId}
                  onValueChange={(value) => setField("categoryId", value)}
                >
                  <SelectTrigger id="product-category">
                    <SelectValue placeholder="No category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">No category</SelectItem>
                    {options.categories.map((category) => (
                      <SelectItem key={category.id} value={category.id}>
                        {category.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Materials and collections</CardTitle>
            <CardDescription>
              Connect the record to the fibre story and seasonal edits.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-8 lg:grid-cols-2">
            <div>
              <p className="text-sm font-medium">Materials</p>
              {options.materials.length === 0 ? (
                <p className="mt-2 text-sm text-muted-foreground">No materials are seeded yet.</p>
              ) : (
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  {options.materials.map((material) => (
                    <div key={material.id} className="flex items-center gap-3">
                      <Checkbox
                        id={`material-${material.id}`}
                        checked={materialIds.includes(material.id)}
                        onCheckedChange={(checked) =>
                          toggleId(setMaterialIds, material.id, checked === true)
                        }
                      />
                      <Label htmlFor={`material-${material.id}`}>{material.name}</Label>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <p className="text-sm font-medium">Collections</p>
              {options.collections.length === 0 ? (
                <p className="mt-2 text-sm text-muted-foreground">
                  No collections yet.{" "}
                  <Link
                    href="/admin/catalogue/collections"
                    className="text-foreground underline underline-offset-4"
                  >
                    Create one
                  </Link>
                  .
                </p>
              ) : (
                <div className="mt-3 grid gap-3">
                  {options.collections.map((collection) => (
                    <div key={collection.id} className="flex items-center gap-3">
                      <Checkbox
                        id={`collection-${collection.id}`}
                        checked={collectionIds.includes(collection.id)}
                        onCheckedChange={(checked) =>
                          toggleId(setCollectionIds, collection.id, checked === true)
                        }
                      />
                      <Label htmlFor={`collection-${collection.id}`}>{collection.name}</Label>
                      <Badge variant="neutral">{collection.status}</Badge>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Product images</CardTitle>
            <CardDescription>
              Select public, ready images from the media library. Selection order is saved.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {options.media.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No public ready images.{" "}
                <Link href="/admin/media" className="text-foreground underline underline-offset-4">
                  Upload one in the media library
                </Link>
                .
              </p>
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {options.media.map((image) => {
                  const selected = mediaIds.includes(image.id);

                  return (
                    <button
                      key={image.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => toggleId(setMediaIds, image.id, !selected)}
                      className={
                        selected
                          ? "group relative overflow-hidden rounded-xl border-2 border-primary text-left"
                          : "group relative overflow-hidden rounded-xl border border-border text-left transition-colors hover:border-border-strong"
                      }
                    >
                      <span className="relative block aspect-square bg-surface-muted">
                        <Image
                          src={`/api/admin/media/${image.id}/image`}
                          alt={image.alt || "Media option"}
                          fill
                          unoptimized
                          sizes="(max-width: 640px) 50vw, 25vw"
                          className="object-cover"
                        />
                      </span>
                      <span className="block p-2 text-xs text-muted-foreground">
                        {image.alt || "No alt text"}
                      </span>
                      {selected ? (
                        <span className="absolute top-2 right-2 flex size-6 items-center justify-center rounded-full bg-primary text-primary-foreground">
                          <Check className="size-4" aria-hidden="true" />
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </div>
            )}
            <p className="mt-3 text-xs text-muted-foreground">{mediaIds.length} selected</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Search and publishing</CardTitle>
            <CardDescription>
              Control search previews and whether the record is visible.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-5">
            <Field
              id="product-seo-title"
              label="SEO title"
              hint={`${values.seoTitle.length}/70 characters`}
              error={fieldErrors.seoTitle}
            >
              <Input
                value={values.seoTitle}
                maxLength={70}
                onChange={(event) => setField("seoTitle", event.target.value)}
              />
            </Field>

            <Field
              id="product-seo-description"
              label="SEO description"
              hint={`${values.seoDescription.length}/160 characters`}
              error={fieldErrors.seoDescription}
            >
              <Textarea
                value={values.seoDescription}
                rows={3}
                maxLength={160}
                onChange={(event) => setField("seoDescription", event.target.value)}
              />
            </Field>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-5">
              <div>
                <p className="text-sm font-medium">Featured product</p>
                <p className="text-sm text-muted-foreground">
                  Featured products can appear in selected storefront sections.
                </p>
              </div>
              <Switch
                aria-label="Featured product"
                checked={values.featured}
                onCheckedChange={(checked) => setField("featured", checked)}
              />
            </div>

            <div className="grid gap-2 border-t border-border pt-5">
              <Label htmlFor="product-status">Status</Label>
              {mode === "create" ? (
                <div className="flex items-center gap-2">
                  <Badge variant="warning">draft</Badge>
                  <p className="text-sm text-muted-foreground">New products start as drafts.</p>
                </div>
              ) : (
                <>
                  <Select
                    value={values.status}
                    onValueChange={(value) => setField("status", value as ProductStatus)}
                  >
                    <SelectTrigger id="product-status" className="max-w-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="draft">Draft</SelectItem>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="archived">Archived</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground">
                    Active products need at least one active variant. Archiving keeps the record and
                    its history.
                  </p>
                </>
              )}
            </div>
          </CardContent>
        </Card>

        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" loading={saving}>
            {mode === "create" ? "Create draft" : "Save product"}
          </Button>
          <Button asChild variant="ghost">
            <Link href={product ? `/admin/catalogue/${product.id}` : "/admin/catalogue"}>
              Cancel
            </Link>
          </Button>
        </div>
      </fieldset>
    </form>
  );
}
