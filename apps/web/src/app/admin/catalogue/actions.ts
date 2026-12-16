"use server";

import { can } from "@canaveda/auth";
import {
  categories,
  collections,
  inventory,
  inventoryMovements,
  media,
  productCollections,
  productMaterials,
  productMedia,
  productVariants,
  products,
} from "@canaveda/database";
import { isRole, parseMoneyToMinor, slugify } from "@canaveda/domain";
import {
  catalogueIdSchema,
  categoryInputSchema,
  collectionInputSchema,
  productInputSchema,
  variantInputSchema,
  type CategoryInput,
  type CollectionInput,
  type ProductInput,
  type VariantInput,
} from "@canaveda/validation";
import { and, count, eq, inArray, ne } from "drizzle-orm";
import { revalidatePath } from "next/cache";

import { getAuthorizedSession } from "@/lib/auth";
import { getDb } from "@/lib/db";
import type { VariantItem } from "@/lib/catalogue-types";

export type CatalogueActionResult<T> = { ok: true; data: T } | { ok: false; error: string };

function errorCode(error: unknown): string | undefined {
  if (!error || typeof error !== "object") {
    return undefined;
  }

  const direct = (error as { code?: unknown }).code;

  if (typeof direct === "string") {
    return direct;
  }

  const cause = (error as { cause?: unknown }).cause;

  if (
    cause &&
    typeof cause === "object" &&
    typeof (cause as { code?: unknown }).code === "string"
  ) {
    return (cause as { code: string }).code;
  }

  return undefined;
}

function catalogueError(error: unknown): { ok: false; error: string } {
  if (error instanceof Error) {
    if (
      error.message === "Sign in to continue." ||
      error.message.startsWith("You do not have permission")
    ) {
      return { ok: false, error: error.message };
    }
  }

  if (errorCode(error) === "23505") {
    return { ok: false, error: "That slug or SKU is already in use." };
  }

  if (errorCode(error) === "23503") {
    return { ok: false, error: "A selected category, collection or material no longer exists." };
  }

  return { ok: false, error: "The catalogue change could not be saved. Try again." };
}

function revalidateCatalogue(productId?: string) {
  revalidatePath("/admin/catalogue");
  revalidatePath("/admin/catalogue/categories");
  revalidatePath("/admin/catalogue/collections");

  if (productId) {
    revalidatePath(`/admin/catalogue/${productId}`);
  }
}

async function syncInventory(variantId: string, quantity: number, actorId: string) {
  const db = getDb();
  const [existing] = await db
    .select({ quantity: inventory.quantity })
    .from(inventory)
    .where(eq(inventory.variantId, variantId))
    .limit(1);
  const previousQuantity = existing?.quantity ?? 0;
  const delta = quantity - previousQuantity;

  if (existing) {
    await db
      .update(inventory)
      .set({ quantity, updatedAt: new Date() })
      .where(eq(inventory.variantId, variantId));
  } else {
    await db.insert(inventory).values({ variantId, quantity });
  }

  if (delta !== 0) {
    await db.insert(inventoryMovements).values({
      variantId,
      actorId,
      delta,
      reason: "admin_adjustment",
      note: "Stock set from product administration.",
    });
  }
}

async function syncProductRelations(
  productId: string,
  input: {
    materialIds: string[];
    collectionIds: string[];
    mediaIds: string[];
  },
) {
  const db = getDb();

  await Promise.all([
    db.delete(productMaterials).where(eq(productMaterials.productId, productId)),
    db.delete(productCollections).where(eq(productCollections.productId, productId)),
    db.delete(productMedia).where(eq(productMedia.productId, productId)),
  ]);

  if (input.materialIds.length > 0) {
    await db.insert(productMaterials).values(
      input.materialIds.map((materialId, position) => ({
        productId,
        materialId,
        position,
      })),
    );
  }

  if (input.collectionIds.length > 0) {
    await db.insert(productCollections).values(
      input.collectionIds.map((collectionId, position) => ({
        productId,
        collectionId,
        position,
      })),
    );
  }

  if (input.mediaIds.length > 0) {
    await db.insert(productMedia).values(
      input.mediaIds.map((mediaId, position) => ({
        productId,
        mediaId,
        position,
      })),
    );
  }
}

export async function saveProduct(
  input: ProductInput,
): Promise<CatalogueActionResult<{ id: string; slug: string }>> {
  try {
    const parsed = productInputSchema.safeParse(input);

    if (!parsed.success) {
      return { ok: false, error: parsed.error.issues[0]?.message ?? "Check the product fields." };
    }

    const isUpdate = Boolean(parsed.data.id);
    const session = await getAuthorizedSession(isUpdate ? "products:update" : "products:create");
    const slug = slugify(parsed.data.slug || parsed.data.name);

    if (!slug) {
      return { ok: false, error: "Enter a product name with at least one letter or number." };
    }

    if (!isUpdate && parsed.data.status !== "draft") {
      return {
        ok: false,
        error: "Create the product as a draft, then add a variant before activating it.",
      };
    }

    if (parsed.data.mediaIds.length > 0) {
      const usableMedia = await getDb()
        .select({ id: media.id })
        .from(media)
        .where(
          and(
            inArray(media.id, parsed.data.mediaIds),
            eq(media.status, "ready"),
            eq(media.visibility, "public"),
          ),
        );

      if (usableMedia.length !== new Set(parsed.data.mediaIds).size) {
        return { ok: false, error: "Choose only public, ready images from the media library." };
      }
    }

    if (isUpdate && parsed.data.status === "active") {
      const [activeVariants] = await getDb()
        .select({ total: count() })
        .from(productVariants)
        .where(
          and(eq(productVariants.productId, parsed.data.id!), eq(productVariants.active, true)),
        );

      if (Number(activeVariants?.total ?? 0) === 0) {
        return {
          ok: false,
          error: "Add at least one active variant before activating the product.",
        };
      }
    }

    const values = {
      name: parsed.data.name,
      slug,
      subtitle: parsed.data.subtitle,
      description: parsed.data.description,
      composition: parsed.data.composition,
      careInstructions: parsed.data.careInstructions,
      countryOfOrigin: parsed.data.countryOfOrigin || null,
      categoryId: parsed.data.categoryId || null,
      status: parsed.data.status,
      featured: parsed.data.featured,
      seoTitle: parsed.data.seoTitle || null,
      seoDescription: parsed.data.seoDescription || null,
      updatedAt: new Date(),
    };

    if (isUpdate) {
      const [existing] = await getDb()
        .select({ id: products.id, publishedAt: products.publishedAt })
        .from(products)
        .where(eq(products.id, parsed.data.id!))
        .limit(1);

      if (!existing) {
        return { ok: false, error: "This product does not exist." };
      }

      const publishedAt =
        parsed.data.status === "active" && !existing.publishedAt
          ? new Date()
          : existing.publishedAt;

      await getDb()
        .update(products)
        .set({ ...values, publishedAt })
        .where(eq(products.id, parsed.data.id!));

      await syncProductRelations(parsed.data.id!, parsed.data);
      revalidateCatalogue(parsed.data.id);

      return { ok: true, data: { id: parsed.data.id!, slug } };
    }

    let productId: string | null = null;

    try {
      const [created] = await getDb()
        .insert(products)
        .values({
          ...values,
          createdById: session.user.id,
          publishedAt: null,
        })
        .returning({ id: products.id });

      if (!created) {
        return { ok: false, error: "The product could not be created." };
      }

      productId = created.id;
      await syncProductRelations(created.id, parsed.data);
      revalidateCatalogue(created.id);

      return { ok: true, data: { id: created.id, slug } };
    } catch (error) {
      if (productId) {
        await getDb().delete(products).where(eq(products.id, productId));
      }

      return catalogueError(error);
    }
  } catch (error) {
    return catalogueError(error);
  }
}

export async function saveVariant(
  input: VariantInput,
): Promise<CatalogueActionResult<VariantItem>> {
  try {
    const parsed = variantInputSchema.safeParse(input);

    if (!parsed.success) {
      return { ok: false, error: parsed.error.issues[0]?.message ?? "Check the variant fields." };
    }

    const session = await getAuthorizedSession("products:update");
    const sessionUserId = session.user.id;

    const [product] = await getDb()
      .select({ id: products.id, status: products.status })
      .from(products)
      .where(eq(products.id, parsed.data.productId))
      .limit(1);

    if (!product) {
      return { ok: false, error: "This product does not exist." };
    }

    const priceMinor = parseMoneyToMinor(parsed.data.price, parsed.data.currency);

    if (priceMinor === null) {
      return {
        ok: false,
        error: `Enter a valid price for ${parsed.data.currency}.`,
      };
    }

    const compareAtPriceMinor = parsed.data.compareAtPrice
      ? parseMoneyToMinor(parsed.data.compareAtPrice, parsed.data.currency)
      : null;

    if (parsed.data.compareAtPrice && compareAtPriceMinor === null) {
      return { ok: false, error: "Enter a valid compare-at price." };
    }

    if (compareAtPriceMinor !== null && compareAtPriceMinor < priceMinor) {
      return { ok: false, error: "The compare-at price must be at least the selling price." };
    }

    const weightGrams = parsed.data.weightGrams === "" ? null : Number(parsed.data.weightGrams);

    if (weightGrams !== null && (!Number.isInteger(weightGrams) || weightGrams < 0)) {
      return { ok: false, error: "Enter a whole weight in grams, or leave it blank." };
    }

    const stockQuantity = Number(parsed.data.stockQuantity || "0");

    if (!Number.isInteger(stockQuantity) || stockQuantity < 0) {
      return { ok: false, error: "Enter the stock as a whole number of zero or more." };
    }

    const values = {
      title: parsed.data.title,
      sku: parsed.data.sku,
      priceMinor,
      compareAtPriceMinor,
      currency: parsed.data.currency,
      weightGrams,
      barcode: parsed.data.barcode || null,
      active: parsed.data.active,
      updatedAt: new Date(),
    };

    if (parsed.data.id) {
      const [existingVariant] = await getDb()
        .select({ active: productVariants.active })
        .from(productVariants)
        .where(
          and(
            eq(productVariants.id, parsed.data.id),
            eq(productVariants.productId, parsed.data.productId),
          ),
        )
        .limit(1);

      if (!existingVariant) {
        return { ok: false, error: "This variant does not exist." };
      }

      if (existingVariant.active && !parsed.data.active && product.status === "active") {
        const [others] = await getDb()
          .select({ total: count() })
          .from(productVariants)
          .where(
            and(
              eq(productVariants.productId, parsed.data.productId),
              eq(productVariants.active, true),
              ne(productVariants.id, parsed.data.id),
            ),
          );

        if (Number(others?.total ?? 0) === 0) {
          return {
            ok: false,
            error: "Activate another variant or archive the product before deactivating this one.",
          };
        }
      }

      const [updated] = await getDb()
        .update(productVariants)
        .set(values)
        .where(
          and(
            eq(productVariants.id, parsed.data.id),
            eq(productVariants.productId, parsed.data.productId),
          ),
        )
        .returning();

      if (!updated) {
        return { ok: false, error: "This variant does not exist." };
      }

      await syncInventory(updated.id, stockQuantity, sessionUserId);
      revalidateCatalogue(parsed.data.productId);

      return {
        ok: true,
        data: {
          id: updated.id,
          title: updated.title,
          sku: updated.sku,
          priceMinor: updated.priceMinor,
          compareAtPriceMinor: updated.compareAtPriceMinor,
          currency: updated.currency,
          weightGrams: updated.weightGrams,
          stockQuantity,
          barcode: updated.barcode,
          active: updated.active,
          position: updated.position,
        },
      };
    }

    const [total] = await getDb()
      .select({ total: count() })
      .from(productVariants)
      .where(eq(productVariants.productId, parsed.data.productId));

    const [created] = await getDb()
      .insert(productVariants)
      .values({
        ...values,
        productId: parsed.data.productId,
        position: Number(total?.total ?? 0),
      })
      .returning();

    if (!created) {
      return { ok: false, error: "The variant could not be created." };
    }

    await syncInventory(created.id, stockQuantity, sessionUserId);
    revalidateCatalogue(parsed.data.productId);

    return {
      ok: true,
      data: {
        id: created.id,
        title: created.title,
        sku: created.sku,
        priceMinor: created.priceMinor,
        compareAtPriceMinor: created.compareAtPriceMinor,
        currency: created.currency,
        weightGrams: created.weightGrams,
        stockQuantity,
        barcode: created.barcode,
        active: created.active,
        position: created.position,
      },
    };
  } catch (error) {
    return catalogueError(error);
  }
}

export async function setVariantActive(input: {
  productId: string;
  variantId: string;
  active: boolean;
}): Promise<CatalogueActionResult<{ id: string; active: boolean }>> {
  try {
    await getAuthorizedSession("products:update");
    const productId = catalogueIdSchema.safeParse(input.productId);
    const variantId = catalogueIdSchema.safeParse(input.variantId);

    if (!productId.success || !variantId.success) {
      return { ok: false, error: "Choose a valid variant." };
    }

    if (!input.active) {
      const [product] = await getDb()
        .select({ status: products.status })
        .from(products)
        .where(eq(products.id, productId.data))
        .limit(1);
      const [variant] = await getDb()
        .select({ active: productVariants.active })
        .from(productVariants)
        .where(
          and(
            eq(productVariants.id, variantId.data),
            eq(productVariants.productId, productId.data),
          ),
        )
        .limit(1);

      if (product?.status === "active" && variant?.active) {
        const [activeCount] = await getDb()
          .select({ total: count() })
          .from(productVariants)
          .where(
            and(eq(productVariants.productId, productId.data), eq(productVariants.active, true)),
          );

        if (Number(activeCount?.total ?? 0) <= 1) {
          return {
            ok: false,
            error: "Activate another variant or archive the product before deactivating this one.",
          };
        }
      }
    }

    const [updated] = await getDb()
      .update(productVariants)
      .set({ active: input.active, updatedAt: new Date() })
      .where(
        and(eq(productVariants.id, variantId.data), eq(productVariants.productId, productId.data)),
      )
      .returning({ id: productVariants.id, active: productVariants.active });

    if (!updated) {
      return { ok: false, error: "This variant does not exist." };
    }

    revalidateCatalogue(productId.data);

    return { ok: true, data: updated };
  } catch (error) {
    return catalogueError(error);
  }
}

export async function saveCategory(
  input: CategoryInput,
): Promise<CatalogueActionResult<{ id: string; slug: string }>> {
  try {
    await getAuthorizedSession("products:update");
    const parsed = categoryInputSchema.safeParse(input);

    if (!parsed.success) {
      return { ok: false, error: parsed.error.issues[0]?.message ?? "Check the category fields." };
    }

    const slug = slugify(parsed.data.slug || parsed.data.name);

    if (!slug) {
      return { ok: false, error: "Enter a category name with a letter or number." };
    }

    if (parsed.data.id && parsed.data.parentId === parsed.data.id) {
      return { ok: false, error: "A category cannot be its own parent." };
    }

    const values = {
      name: parsed.data.name,
      slug,
      description: parsed.data.description,
      parentId: parsed.data.parentId || null,
      position: parsed.data.position,
      updatedAt: new Date(),
    };

    if (parsed.data.id) {
      const [updated] = await getDb()
        .update(categories)
        .set(values)
        .where(eq(categories.id, parsed.data.id))
        .returning({ id: categories.id });

      if (!updated) {
        return { ok: false, error: "This category does not exist." };
      }

      revalidateCatalogue();
      revalidatePath("/admin/catalogue/categories");

      return { ok: true, data: { id: updated.id, slug } };
    }

    const [created] = await getDb()
      .insert(categories)
      .values(values)
      .returning({ id: categories.id });

    if (!created) {
      return { ok: false, error: "The category could not be created." };
    }

    revalidateCatalogue();
    revalidatePath("/admin/catalogue/categories");

    return { ok: true, data: { id: created.id, slug } };
  } catch (error) {
    return catalogueError(error);
  }
}

export async function saveCollection(
  input: CollectionInput,
): Promise<CatalogueActionResult<{ id: string; slug: string }>> {
  try {
    const isUpdate = Boolean(input.id);
    const session = await getAuthorizedSession("products:read");
    const role = isRole(session.user.role) ? session.user.role : null;
    const canManage = role
      ? isUpdate
        ? can(role, "products:update") || can(role, "content:update")
        : can(role, "products:create") || can(role, "content:create")
      : false;

    if (!canManage) {
      return { ok: false, error: "You do not have permission to do that." };
    }

    const parsed = collectionInputSchema.safeParse(input);

    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Check the collection fields.",
      };
    }

    const slug = slugify(parsed.data.slug || parsed.data.name);

    if (!slug) {
      return { ok: false, error: "Enter a collection name with a letter or number." };
    }

    if (parsed.data.id) {
      const [existing] = await getDb()
        .select({ publishedAt: collections.publishedAt })
        .from(collections)
        .where(eq(collections.id, parsed.data.id))
        .limit(1);

      if (!existing) {
        return { ok: false, error: "This collection does not exist." };
      }

      if (
        parsed.data.status === "published" &&
        (!isRole(session.user.role) || !can(session.user.role, "content:publish"))
      ) {
        return { ok: false, error: "You do not have permission to publish a collection." };
      }

      const publishedAt =
        parsed.data.status === "published"
          ? (existing.publishedAt ?? new Date())
          : existing.publishedAt;

      const [updated] = await getDb()
        .update(collections)
        .set({
          name: parsed.data.name,
          slug,
          description: parsed.data.description,
          status: parsed.data.status,
          position: parsed.data.position,
          publishedAt,
          updatedAt: new Date(),
        })
        .where(eq(collections.id, parsed.data.id))
        .returning({ id: collections.id });

      if (!updated) {
        return { ok: false, error: "This collection does not exist." };
      }

      revalidateCatalogue();
      revalidatePath("/admin/catalogue/collections");

      return { ok: true, data: { id: updated.id, slug } };
    }

    if (
      parsed.data.status === "published" &&
      (!isRole(session.user.role) || !can(session.user.role, "content:publish"))
    ) {
      return { ok: false, error: "You do not have permission to publish a collection." };
    }

    const [created] = await getDb()
      .insert(collections)
      .values({
        name: parsed.data.name,
        slug,
        description: parsed.data.description,
        status: parsed.data.status,
        position: parsed.data.position,
        publishedAt: parsed.data.status === "published" ? new Date() : null,
      })
      .returning({ id: collections.id });

    if (!created) {
      return { ok: false, error: "The collection could not be created." };
    }

    revalidateCatalogue();
    revalidatePath("/admin/catalogue/collections");

    return { ok: true, data: { id: created.id, slug } };
  } catch (error) {
    return catalogueError(error);
  }
}
