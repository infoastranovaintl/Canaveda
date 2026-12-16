"use server";

import { auditLogs, contentPages } from "@canaveda/database";
import { slugify } from "@canaveda/domain";
import { contentPageInputSchema } from "@canaveda/validation";
import { and, eq, ne } from "drizzle-orm";
import { revalidatePath } from "next/cache";

import { getAuthorizedSession } from "@/lib/auth";
import { getDb } from "@/lib/db";

export type ContentActionResult<T> = { ok: true; data: T } | { ok: false; error: string };

function contentError(error: unknown): { ok: false; error: string } {
  if (
    error instanceof Error &&
    (error.message === "Sign in to continue." ||
      error.message.startsWith("You do not have permission"))
  ) {
    return { ok: false, error: error.message };
  }

  return { ok: false, error: "The page could not be saved. Try again." };
}

export async function saveContentPage(
  input: unknown,
): Promise<ContentActionResult<{ id: string }>> {
  try {
    const session = await getAuthorizedSession(
      input && typeof input === "object" && "id" in input && input.id
        ? "content:update"
        : "content:create",
    );
    const parsed = contentPageInputSchema.safeParse(input);

    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Check the page and try again.",
      };
    }

    const slug = slugify(parsed.data.slug || parsed.data.title);

    if (!slug) {
      return { ok: false, error: "Add a title or slug that contains letters or numbers." };
    }

    if (parsed.data.status === "published") {
      await getAuthorizedSession("content:publish");
    }

    const db = getDb();
    const duplicate = await db
      .select({ id: contentPages.id })
      .from(contentPages)
      .where(
        parsed.data.id
          ? and(eq(contentPages.slug, slug), ne(contentPages.id, parsed.data.id))
          : eq(contentPages.slug, slug),
      )
      .limit(1);

    if (duplicate.length > 0) {
      return { ok: false, error: "Another page already uses this slug." };
    }

    const now = new Date();
    const [existing] = parsed.data.id
      ? await db
          .select({ publishedAt: contentPages.publishedAt })
          .from(contentPages)
          .where(eq(contentPages.id, parsed.data.id))
          .limit(1)
      : [];
    const publishedAt = parsed.data.status === "published" ? (existing?.publishedAt ?? now) : null;

    if (parsed.data.id) {
      const [updated] = await db
        .update(contentPages)
        .set({
          slug,
          title: parsed.data.title,
          excerpt: parsed.data.excerpt || null,
          body: parsed.data.body,
          status: parsed.data.status,
          seoTitle: parsed.data.seoTitle || null,
          seoDescription: parsed.data.seoDescription || null,
          publishedAt,
          updatedById: session.user.id,
          updatedAt: now,
        })
        .where(eq(contentPages.id, parsed.data.id))
        .returning({ id: contentPages.id });

      if (!updated) {
        return { ok: false, error: "This page does not exist." };
      }

      await db.insert(auditLogs).values({
        actorId: session.user.id,
        action: "content.update",
        entityType: "content_page",
        entityId: updated.id,
        metadata: { slug, status: parsed.data.status },
      });
      revalidatePath("/admin/content");
      revalidatePath(`/pages/${slug}`);

      return { ok: true, data: { id: updated.id } };
    }

    const [created] = await db
      .insert(contentPages)
      .values({
        slug,
        title: parsed.data.title,
        excerpt: parsed.data.excerpt || null,
        body: parsed.data.body,
        status: parsed.data.status,
        seoTitle: parsed.data.seoTitle || null,
        seoDescription: parsed.data.seoDescription || null,
        publishedAt,
        createdById: session.user.id,
        updatedById: session.user.id,
      })
      .returning({ id: contentPages.id });

    if (!created) {
      return { ok: false, error: "The page could not be created." };
    }

    await db.insert(auditLogs).values({
      actorId: session.user.id,
      action: "content.create",
      entityType: "content_page",
      entityId: created.id,
      metadata: { slug, status: parsed.data.status },
    });
    revalidatePath("/admin/content");
    revalidatePath(`/pages/${slug}`);

    return { ok: true, data: { id: created.id } };
  } catch (error) {
    return contentError(error);
  }
}
