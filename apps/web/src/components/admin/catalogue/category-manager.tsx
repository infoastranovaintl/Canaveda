"use client";

import { slugify } from "@canaveda/domain";
import { categoryInputSchema, type CategoryInput } from "@canaveda/validation";
import {
  Alert,
  AlertDescription,
  Badge,
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Field,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Textarea,
} from "@canaveda/ui";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { saveCategory } from "@/app/admin/catalogue/actions";
import type { CategoryListItem } from "@/lib/catalogue-types";

interface CategoryManagerProps {
  categories: CategoryListItem[];
  canEdit: boolean;
}

type CategoryFormValues = {
  name: string;
  slug: string;
  description: string;
  parentId: string;
  position: string;
};

const emptyForm: CategoryFormValues = {
  name: "",
  slug: "",
  description: "",
  parentId: "none",
  position: "0",
};

export function CategoryManager({ categories, canEdit }: CategoryManagerProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<CategoryListItem | null>(null);
  const [values, setValues] = useState<CategoryFormValues>(emptyForm);
  const [slugTouched, setSlugTouched] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function openCreate() {
    setEditing(null);
    setValues(emptyForm);
    setSlugTouched(false);
    setError(null);
    setOpen(true);
  }

  function openEdit(category: CategoryListItem) {
    setEditing(category);
    setValues({
      name: category.name,
      slug: category.slug,
      description: category.description,
      parentId: category.parentId ?? "none",
      position: String(category.position),
    });
    setSlugTouched(true);
    setError(null);
    setOpen(true);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const input = {
      id: editing?.id,
      name: values.name,
      slug: values.slug,
      description: values.description,
      parentId: values.parentId === "none" ? null : values.parentId,
      position: Number(values.position || 0),
    };
    const parsed = categoryInputSchema.safeParse(input);

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Check the category fields.");
      return;
    }

    setSaving(true);

    try {
      const result = await saveCategory(parsed.data as CategoryInput);

      if (!result.ok) {
        setError(result.error);
        return;
      }

      setOpen(false);
      router.refresh();
    } catch {
      setError("The category could not be saved. Try again.");
    } finally {
      setSaving(false);
    }
  }

  const parentOptions = categories.filter((category) => category.id !== editing?.id);

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl leading-tight sm:text-5xl">Categories</h1>
          <p className="mt-3 max-w-2xl text-sm text-muted-foreground">
            Group products for browsing. A category can have a parent.
          </p>
        </div>
        {canEdit ? (
          <Button type="button" onClick={openCreate}>
            New category
          </Button>
        ) : null}
      </div>

      {categories.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-border-strong px-6 py-16 text-center">
          <p className="font-display text-2xl">No categories yet</p>
          <p className="mt-2 text-sm text-muted-foreground">
            Create a category before adding products to a browse group.
          </p>
        </div>
      ) : (
        <div className="mt-8 overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Category</TableHead>
                <TableHead>Parent</TableHead>
                <TableHead>Products</TableHead>
                <TableHead className="hidden sm:table-cell">Position</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {categories.map((category) => (
                <TableRow key={category.id}>
                  <TableCell>
                    <div className="flex flex-col gap-1">
                      <span className="font-medium">{category.name}</span>
                      <span className="text-xs text-muted-foreground">/{category.slug}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {category.parentName ?? "Top level"}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{category.productCount}</Badge>
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">{category.position}</TableCell>
                  <TableCell className="text-right">
                    {canEdit ? (
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() => openEdit(category)}
                      >
                        Edit
                      </Button>
                    ) : null}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit category" : "New category"}</DialogTitle>
            <DialogDescription>
              The slug is the public path. Leave it empty to build one from the name.
            </DialogDescription>
          </DialogHeader>

          {error ? (
            <Alert variant="danger">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          ) : null}

          <form className="grid gap-4" noValidate onSubmit={handleSubmit}>
            <Field id="category-name" label="Name" required>
              <Input
                value={values.name}
                maxLength={120}
                onChange={(event) => {
                  const name = event.target.value;
                  setValues((current) => ({
                    ...current,
                    name,
                    slug: slugTouched ? current.slug : slugify(name),
                  }));
                }}
              />
            </Field>

            <Field id="category-slug" label="Slug">
              <Input
                value={values.slug}
                maxLength={90}
                placeholder="natural-fibre"
                onChange={(event) => {
                  setSlugTouched(true);
                  setValues((current) => ({ ...current, slug: event.target.value }));
                }}
              />
            </Field>

            <Field id="category-description" label="Description">
              <Textarea
                value={values.description}
                rows={3}
                maxLength={1000}
                onChange={(event) =>
                  setValues((current) => ({ ...current, description: event.target.value }))
                }
              />
            </Field>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="category-parent">Parent category</Label>
                <Select
                  value={values.parentId}
                  onValueChange={(value) =>
                    setValues((current) => ({ ...current, parentId: value }))
                  }
                >
                  <SelectTrigger id="category-parent">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Top level</SelectItem>
                    {parentOptions.map((category) => (
                      <SelectItem key={category.id} value={category.id}>
                        {category.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <Field id="category-position" label="Position">
                <Input
                  type="number"
                  min={0}
                  max={10000}
                  value={values.position}
                  onChange={(event) =>
                    setValues((current) => ({ ...current, position: event.target.value }))
                  }
                />
              </Field>
            </div>

            <DialogFooter>
              <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" loading={saving}>
                {editing ? "Save category" : "Create category"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
