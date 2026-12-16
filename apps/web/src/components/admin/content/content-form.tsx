"use client";

import { slugify } from "@canaveda/domain";
import { contentPageInputSchema } from "@canaveda/validation";
import {
  Alert,
  AlertDescription,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Field,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Textarea,
} from "@canaveda/ui";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { saveContentPage } from "@/app/admin/content/actions";
import type { ContentPageItem } from "@/lib/content";

export function ContentForm({ page, canPublish }: { page?: ContentPageItem; canPublish: boolean }) {
  const router = useRouter();
  const [values, setValues] = useState({
    title: page?.title ?? "",
    slug: page?.slug ?? "",
    excerpt: page?.excerpt ?? "",
    body: page?.body ?? "",
    status: (page?.status ?? "draft") as "draft" | "published" | "archived",
    seoTitle: page?.seoTitle ?? "",
    seoDescription: page?.seoDescription ?? "",
  });
  const [slugTouched, setSlugTouched] = useState(Boolean(page));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  function setField<K extends keyof typeof values>(key: K, value: (typeof values)[K]) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setNotice(null);
    setFieldErrors({});

    const parsed = contentPageInputSchema.safeParse({
      id: page?.id,
      ...values,
    });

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
      const result = await saveContentPage(parsed.data);

      if (!result.ok) {
        setError(result.error);
        return;
      }

      if (!page) {
        router.push(`/admin/content/${result.data.id}`);
        return;
      }

      setNotice("Page saved.");
      router.refresh();
    } catch {
      setError("The page could not be saved. Check the connection and try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit}>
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

      <fieldset disabled={saving} className="m-0 grid gap-6 border-0 p-0">
        <Card>
          <CardHeader>
            <CardTitle>Page</CardTitle>
            <CardDescription>
              Plain text with blank lines between paragraphs. Start a line with ## for a heading.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field id="content-title" label="Title" error={fieldErrors.title} required>
                <Input
                  value={values.title}
                  maxLength={160}
                  onChange={(event) => {
                    const title = event.target.value;
                    setField("title", title);

                    if (!slugTouched) {
                      setField("slug", slugify(title));
                    }
                  }}
                />
              </Field>
              <Field
                id="content-slug"
                label="Slug"
                hint="Public URL: /pages/your-slug"
                error={fieldErrors.slug}
                required
              >
                <Input
                  value={values.slug}
                  maxLength={90}
                  onChange={(event) => {
                    setSlugTouched(true);
                    setField("slug", event.target.value);
                  }}
                  onBlur={() => {
                    if (!values.slug.trim()) {
                      setField("slug", slugify(values.title));
                    }
                  }}
                />
              </Field>
            </div>

            <Field id="content-excerpt" label="Excerpt" error={fieldErrors.excerpt}>
              <Textarea
                value={values.excerpt}
                rows={2}
                maxLength={300}
                onChange={(event) => setField("excerpt", event.target.value)}
              />
            </Field>

            <Field
              id="content-body"
              label="Body"
              hint={`${values.body.length} characters`}
              error={fieldErrors.body}
            >
              <Textarea
                value={values.body}
                rows={18}
                maxLength={40_000}
                className="font-mono text-sm"
                onChange={(event) => setField("body", event.target.value)}
              />
            </Field>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Publishing</CardTitle>
            <CardDescription>
              Only published pages are visible to customers. Archived pages are hidden.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-5">
            <div className="grid gap-2">
              <Label htmlFor="content-status">Status</Label>
              <Select
                value={values.status}
                onValueChange={(value) =>
                  setField("status", value as "draft" | "published" | "archived")
                }
              >
                <SelectTrigger id="content-status" className="max-w-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="draft">Draft</SelectItem>
                  <SelectItem value="published" disabled={!canPublish}>
                    Published
                  </SelectItem>
                  <SelectItem value="archived">Archived</SelectItem>
                </SelectContent>
              </Select>
              {!canPublish ? (
                <p className="text-xs text-muted-foreground">
                  Your role can save drafts but cannot publish pages.
                </p>
              ) : null}
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <Field id="content-seo-title" label="SEO title" error={fieldErrors.seoTitle}>
                <Input
                  value={values.seoTitle}
                  maxLength={70}
                  onChange={(event) => setField("seoTitle", event.target.value)}
                />
              </Field>
              <Field
                id="content-seo-description"
                label="SEO description"
                error={fieldErrors.seoDescription}
              >
                <Textarea
                  value={values.seoDescription}
                  rows={3}
                  maxLength={160}
                  onChange={(event) => setField("seoDescription", event.target.value)}
                />
              </Field>
            </div>
          </CardContent>
        </Card>

        <div className="flex flex-wrap gap-3">
          <Button type="submit" loading={saving}>
            {page ? "Save page" : "Create page"}
          </Button>
          <Button asChild variant="ghost">
            <Link href="/admin/content">Cancel</Link>
          </Button>
        </div>
      </fieldset>
    </form>
  );
}
