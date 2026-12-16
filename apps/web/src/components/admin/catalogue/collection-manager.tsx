"use client";

import { slugify } from "@canaveda/domain";
import { collectionInputSchema, type CollectionInput } from "@canaveda/validation";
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

import { saveCollection } from "@/app/admin/catalogue/actions";
import type { CollectionListItem, CollectionStatus } from "@/lib/catalogue-types";

interface CollectionManagerProps {
  collections: CollectionListItem[];
  canCreate: boolean;
  canEdit: boolean;
  canPublish: boolean;
}

type CollectionFormValues = {
  name: string;
  slug: string;
  description: string;
  status: CollectionStatus;
  position: string;
};

const emptyForm: CollectionFormValues = {
  name: "",
  slug: "",
  description: "",
  status: "draft",
  position: "0",
};

function statusVariant(status: CollectionStatus) {
  if (status === "published") return "success" as const;
  if (status === "archived") return "neutral" as const;
  return "warning" as const;
}

export function CollectionManager({
  collections,
  canCreate,
  canEdit,
  canPublish,
}: CollectionManagerProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<CollectionListItem | null>(null);
  const [values, setValues] = useState<CollectionFormValues>(emptyForm);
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

  function openEdit(collection: CollectionListItem) {
    setEditing(collection);
    setValues({
      name: collection.name,
      slug: collection.slug,
      description: collection.description,
      status: collection.status,
      position: String(collection.position),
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
      status: values.status,
      position: Number(values.position || 0),
    };
    const parsed = collectionInputSchema.safeParse(input);

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Check the collection fields.");
      return;
    }

    setSaving(true);

    try {
      const result = await saveCollection(parsed.data as CollectionInput);

      if (!result.ok) {
        setError(result.error);
        return;
      }

      setOpen(false);
      router.refresh();
    } catch {
      setError("The collection could not be saved. Try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl leading-tight sm:text-5xl">Collections</h1>
          <p className="mt-3 max-w-2xl text-sm text-muted-foreground">
            Build edits for the storefront. Publishing needs the content publish permission.
          </p>
        </div>
        {canCreate ? (
          <Button type="button" onClick={openCreate}>
            New collection
          </Button>
        ) : null}
      </div>

      {collections.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-border-strong px-6 py-16 text-center">
          <p className="font-display text-2xl">No collections yet</p>
          <p className="mt-2 text-sm text-muted-foreground">
            Create a collection to group products into a seasonal or material edit.
          </p>
        </div>
      ) : (
        <div className="mt-8 overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Collection</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Products</TableHead>
                <TableHead className="hidden sm:table-cell">Position</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {collections.map((collection) => (
                <TableRow key={collection.id}>
                  <TableCell>
                    <div className="flex flex-col gap-1">
                      <span className="font-medium">{collection.name}</span>
                      <span className="text-xs text-muted-foreground">/{collection.slug}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={statusVariant(collection.status)}>{collection.status}</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{collection.productCount}</Badge>
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">{collection.position}</TableCell>
                  <TableCell className="text-right">
                    {canEdit ? (
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() => openEdit(collection)}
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
            <DialogTitle>{editing ? "Edit collection" : "New collection"}</DialogTitle>
            <DialogDescription>
              Published collections can appear on the storefront. Drafts stay internal.
            </DialogDescription>
          </DialogHeader>

          {error ? (
            <Alert variant="danger">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          ) : null}

          <form className="grid gap-4" noValidate onSubmit={handleSubmit}>
            <Field id="collection-name" label="Name" required>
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

            <Field id="collection-slug" label="Slug">
              <Input
                value={values.slug}
                maxLength={90}
                placeholder="hemp-edit"
                onChange={(event) => {
                  setSlugTouched(true);
                  setValues((current) => ({ ...current, slug: event.target.value }));
                }}
              />
            </Field>

            <Field id="collection-description" label="Description">
              <Textarea
                value={values.description}
                rows={3}
                maxLength={3000}
                onChange={(event) =>
                  setValues((current) => ({ ...current, description: event.target.value }))
                }
              />
            </Field>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="collection-status">Status</Label>
                <Select
                  value={values.status}
                  onValueChange={(value) =>
                    setValues((current) => ({
                      ...current,
                      status: value as CollectionStatus,
                    }))
                  }
                >
                  <SelectTrigger id="collection-status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="draft">Draft</SelectItem>
                    <SelectItem value="published" disabled={!canPublish}>
                      Published{canPublish ? "" : " — no permission"}
                    </SelectItem>
                    <SelectItem value="archived">Archived</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Field id="collection-position" label="Position">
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
                {editing ? "Save collection" : "Create collection"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
