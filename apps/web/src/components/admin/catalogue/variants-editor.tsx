"use client";

import { formatMoney, formatMoneyInput, money } from "@canaveda/domain";
import { variantInputSchema, type VariantInput } from "@canaveda/validation";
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
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@canaveda/ui";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { saveVariant, setVariantActive } from "@/app/admin/catalogue/actions";
import type { VariantItem } from "@/lib/catalogue-types";

interface VariantsEditorProps {
  productId: string;
  variants: VariantItem[];
  canEdit: boolean;
}

type VariantFormValues = {
  title: string;
  sku: string;
  price: string;
  compareAtPrice: string;
  currency: string;
  weightGrams: string;
  stockQuantity: string;
  barcode: string;
  active: boolean;
};

const emptyForm: VariantFormValues = {
  title: "",
  sku: "",
  price: "",
  compareAtPrice: "",
  currency: "",
  weightGrams: "",
  stockQuantity: "0",
  barcode: "",
  active: true,
};

export function VariantsEditor({ productId, variants, canEdit }: VariantsEditorProps) {
  const router = useRouter();
  const [items, setItems] = useState(variants);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<VariantItem | null>(null);
  const [values, setValues] = useState<VariantFormValues>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [listError, setListError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  function openCreate() {
    setEditing(null);
    setValues({
      ...emptyForm,
      currency: items[0]?.currency ?? "",
    });
    setError(null);
    setOpen(true);
  }

  function openEdit(variant: VariantItem) {
    setEditing(variant);
    setValues({
      title: variant.title,
      sku: variant.sku,
      price: formatMoneyInput(variant.priceMinor, variant.currency),
      compareAtPrice:
        variant.compareAtPriceMinor === null
          ? ""
          : formatMoneyInput(variant.compareAtPriceMinor, variant.currency),
      currency: variant.currency,
      weightGrams: variant.weightGrams === null ? "" : String(variant.weightGrams),
      stockQuantity: String(variant.stockQuantity),
      barcode: variant.barcode ?? "",
      active: variant.active,
    });
    setError(null);
    setOpen(true);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const input = {
      id: editing?.id,
      productId,
      title: values.title,
      sku: values.sku,
      price: values.price,
      compareAtPrice: values.compareAtPrice,
      currency: values.currency,
      weightGrams: values.weightGrams,
      stockQuantity: values.stockQuantity,
      barcode: values.barcode,
      active: values.active,
    };
    const parsed = variantInputSchema.safeParse(input);

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Check the variant fields.");
      return;
    }

    setSaving(true);

    try {
      const result = await saveVariant(parsed.data as VariantInput);

      if (!result.ok) {
        setError(result.error);
        return;
      }

      setItems((current) =>
        editing
          ? current.map((item) => (item.id === result.data.id ? result.data : item))
          : [...current, result.data],
      );
      setOpen(false);
      router.refresh();
    } catch {
      setError("The variant could not be saved. Try again.");
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(variant: VariantItem) {
    setBusyId(variant.id);
    setListError(null);

    try {
      const result = await setVariantActive({
        productId,
        variantId: variant.id,
        active: !variant.active,
      });

      if (!result.ok) {
        setListError(result.error);
        return;
      }

      setItems((current) =>
        current.map((item) =>
          item.id === variant.id ? { ...item, active: result.data.active } : item,
        ),
      );
      router.refresh();
    } catch {
      setListError("The variant status could not be changed.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section aria-labelledby="variants-heading" className="grid gap-4">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 id="variants-heading" className="font-display text-2xl leading-tight">
            Variants
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            A product needs at least one active variant before it can become active. Use a real SKU
            and the confirmed price and currency.
          </p>
        </div>
        {canEdit ? (
          <Button type="button" onClick={openCreate}>
            Add variant
          </Button>
        ) : null}
      </div>

      {listError ? (
        <Alert variant="danger">
          <AlertDescription>{listError}</AlertDescription>
        </Alert>
      ) : null}

      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border-strong px-6 py-12 text-center">
          <p className="font-display text-xl">No variants yet</p>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            Add a variant with a SKU, price and currency. Prices are stored in integer minor units.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Variant</TableHead>
                <TableHead>SKU</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Stock</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((variant) => (
                <TableRow key={variant.id}>
                  <TableCell className="font-medium">{variant.title}</TableCell>
                  <TableCell className="text-muted-foreground">{variant.sku}</TableCell>
                  <TableCell>
                    {formatMoney(money(variant.priceMinor, variant.currency))}
                    {variant.compareAtPriceMinor !== null ? (
                      <span className="ml-2 text-xs text-muted-foreground line-through">
                        {formatMoney(money(variant.compareAtPriceMinor, variant.currency))}
                      </span>
                    ) : null}
                  </TableCell>
                  <TableCell>{variant.stockQuantity}</TableCell>
                  <TableCell>
                    <Badge variant={variant.active ? "success" : "neutral"}>
                      {variant.active ? "active" : "inactive"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {canEdit ? (
                      <div className="flex justify-end gap-1">
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          onClick={() => openEdit(variant)}
                        >
                          Edit
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          loading={busyId === variant.id}
                          onClick={() => toggleActive(variant)}
                        >
                          {variant.active ? "Deactivate" : "Activate"}
                        </Button>
                      </div>
                    ) : null}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit variant" : "Add variant"}</DialogTitle>
            <DialogDescription>
              Enter prices in the selected currency. The server converts them to minor units.
            </DialogDescription>
          </DialogHeader>

          {error ? (
            <Alert variant="danger">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          ) : null}

          <form className="grid gap-4" noValidate onSubmit={handleSubmit}>
            <Field id="variant-title" label="Title" required>
              <Input
                value={values.title}
                maxLength={120}
                placeholder="Natural"
                onChange={(event) =>
                  setValues((current) => ({ ...current, title: event.target.value }))
                }
              />
            </Field>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field id="variant-sku" label="SKU" required>
                <Input
                  value={values.sku}
                  maxLength={64}
                  placeholder="HEMP-NAT"
                  onChange={(event) =>
                    setValues((current) => ({ ...current, sku: event.target.value }))
                  }
                />
              </Field>

              <Field
                id="variant-currency"
                label="Currency"
                hint="ISO 4217, for example NPR."
                required
              >
                <Input
                  value={values.currency}
                  maxLength={3}
                  className="uppercase"
                  placeholder="NPR"
                  onChange={(event) =>
                    setValues((current) => ({
                      ...current,
                      currency: event.target.value.toUpperCase(),
                    }))
                  }
                />
              </Field>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field id="variant-price" label="Price" required>
                <Input
                  value={values.price}
                  inputMode="decimal"
                  placeholder="1200.00"
                  onChange={(event) =>
                    setValues((current) => ({ ...current, price: event.target.value }))
                  }
                />
              </Field>

              <Field id="variant-compare" label="Compare-at price" hint="Optional.">
                <Input
                  value={values.compareAtPrice}
                  inputMode="decimal"
                  placeholder="1500.00"
                  onChange={(event) =>
                    setValues((current) => ({ ...current, compareAtPrice: event.target.value }))
                  }
                />
              </Field>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field id="variant-stock" label="Stock quantity" required>
                <Input
                  value={values.stockQuantity}
                  inputMode="numeric"
                  placeholder="0"
                  onChange={(event) =>
                    setValues((current) => ({ ...current, stockQuantity: event.target.value }))
                  }
                />
              </Field>

              <Field id="variant-weight" label="Weight (grams)" hint="Optional.">
                <Input
                  value={values.weightGrams}
                  inputMode="numeric"
                  placeholder="250"
                  onChange={(event) =>
                    setValues((current) => ({ ...current, weightGrams: event.target.value }))
                  }
                />
              </Field>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field id="variant-barcode" label="Barcode" hint="Optional.">
                <Input
                  value={values.barcode}
                  maxLength={64}
                  onChange={(event) =>
                    setValues((current) => ({ ...current, barcode: event.target.value }))
                  }
                />
              </Field>
            </div>

            <div className="flex items-center justify-between gap-4 rounded-lg border border-border p-4">
              <div>
                <Label htmlFor="variant-active">Active</Label>
                <p className="text-xs text-muted-foreground">
                  Inactive variants stay in the record but are not sold.
                </p>
              </div>
              <Switch
                id="variant-active"
                checked={values.active}
                onCheckedChange={(checked) =>
                  setValues((current) => ({ ...current, active: checked }))
                }
              />
            </div>

            <DialogFooter>
              <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" loading={saving}>
                {editing ? "Save variant" : "Add variant"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </section>
  );
}
