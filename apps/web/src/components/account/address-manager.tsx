"use client";

import { addressInputSchema } from "@canaveda/validation";
import {
  Alert,
  AlertDescription,
  Badge,
  Button,
  Checkbox,
  cn,
  Field,
  Input,
  Label,
} from "@canaveda/ui";
import { MapPin, Pencil, Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { deleteAddress, saveAddress } from "@/app/(portal)/account/addresses/actions";
import type { AddressItem } from "@/lib/addresses";

interface AddressValues {
  label: string;
  fullName: string;
  company: string;
  line1: string;
  line2: string;
  city: string;
  region: string;
  postalCode: string;
  countryCode: string;
  phone: string;
  isDefaultShipping: boolean;
  isDefaultBilling: boolean;
}

const EMPTY: AddressValues = {
  label: "Address",
  fullName: "",
  company: "",
  line1: "",
  line2: "",
  city: "",
  region: "",
  postalCode: "",
  countryCode: "",
  phone: "",
  isDefaultShipping: false,
  isDefaultBilling: false,
};

function valuesFrom(address: AddressItem): AddressValues {
  return {
    label: address.label,
    fullName: address.fullName,
    company: address.company,
    line1: address.line1,
    line2: address.line2,
    city: address.city,
    region: address.region,
    postalCode: address.postalCode,
    countryCode: address.countryCode,
    phone: address.phone,
    isDefaultShipping: address.isDefaultShipping,
    isDefaultBilling: address.isDefaultBilling,
  };
}

export function AddressManager({ addresses }: { addresses: AddressItem[] }) {
  const router = useRouter();
  const [editingId, setEditingId] = useState<string | null>(addresses.length === 0 ? "new" : null);
  const [values, setValues] = useState<AddressValues>(
    addresses.length === 0 ? { ...EMPTY, isDefaultShipping: true } : EMPTY,
  );
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  function setField<K extends keyof AddressValues>(key: K, value: AddressValues[K]) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  function startNew() {
    setEditingId("new");
    setValues({ ...EMPTY, isDefaultShipping: addresses.length === 0 });
    setError(null);
    setNotice(null);
    setFieldErrors({});
  }

  function startEdit(address: AddressItem) {
    setEditingId(address.id);
    setValues(valuesFrom(address));
    setError(null);
    setNotice(null);
    setFieldErrors({});
  }

  function cancelEdit() {
    setEditingId(null);
    setValues(EMPTY);
    setError(null);
    setFieldErrors({});
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setNotice(null);
    setFieldErrors({});

    const parsed = addressInputSchema.safeParse({
      id: editingId && editingId !== "new" ? editingId : undefined,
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
      const result = await saveAddress(parsed.data);

      if (!result.ok) {
        setError(result.error);
        return;
      }

      setNotice("Address saved.");
      setEditingId(null);
      setValues(EMPTY);
      router.refresh();
    } catch {
      setError("The address could not be saved. Check the connection and try again.");
    } finally {
      setSaving(false);
    }
  }

  async function remove(address: AddressItem) {
    if (!window.confirm(`Remove ${address.label}?`)) {
      return;
    }

    setBusyId(address.id);
    setError(null);

    try {
      const result = await deleteAddress(address.id);

      if (!result.ok) {
        setError(result.error);
        return;
      }

      if (editingId === address.id) {
        setEditingId(null);
      }

      router.refresh();
    } catch {
      setError("The address could not be removed. Try again.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="grid gap-6">
      {error ? (
        <Alert variant="danger">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : null}

      {notice ? (
        <Alert variant="success">
          <AlertDescription>{notice}</AlertDescription>
        </Alert>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs font-medium tracking-[0.14em] text-muted-foreground uppercase">
          {addresses.length} {addresses.length === 1 ? "saved address" : "saved addresses"}
        </p>
        {editingId === null ? (
          <Button type="button" onClick={startNew}>
            <Plus className="size-4" aria-hidden="true" />
            Add address
          </Button>
        ) : null}
      </div>

      {addresses.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {addresses.map((address) => (
            <article
              key={address.id}
              className={cn(
                "flex flex-col rounded-2xl border bg-surface p-5 transition-[border-color,box-shadow] hover:border-border-strong hover:shadow-soft",
                editingId === address.id ? "border-primary/60" : "border-border",
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="flex size-9 items-center justify-center rounded-xl bg-surface-muted text-muted-foreground">
                    <MapPin className="size-4" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="font-display text-xl leading-tight">{address.label}</h3>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {address.city}, {address.countryCode}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap justify-end gap-1.5">
                  {address.isDefaultShipping ? (
                    <Badge variant="accent">Default shipping</Badge>
                  ) : null}
                  {address.isDefaultBilling ? (
                    <Badge variant="outline">Default billing</Badge>
                  ) : null}
                </div>
              </div>

              <address className="mt-4 flex-1 border-t border-border pt-4 text-sm leading-relaxed text-muted-foreground not-italic">
                <span className="font-medium text-foreground">{address.fullName}</span>
                {address.company ? (
                  <>
                    <br />
                    {address.company}
                  </>
                ) : null}
                <br />
                {address.line1}
                {address.line2 ? (
                  <>
                    <br />
                    {address.line2}
                  </>
                ) : null}
                <br />
                {address.city}
                {address.region ? `, ${address.region}` : ""} {address.postalCode}
                <br />
                {address.countryCode}
                {address.phone ? (
                  <>
                    <br />
                    {address.phone}
                  </>
                ) : null}
              </address>

              <div className="mt-5 flex flex-wrap gap-2 border-t border-border pt-4">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => startEdit(address)}
                >
                  <Pencil className="size-3.5" aria-hidden="true" />
                  Edit
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="danger"
                  disabled={busyId === address.id}
                  onClick={() => remove(address)}
                >
                  <Trash2 className="size-3.5" aria-hidden="true" />
                  Remove
                </Button>
              </div>
            </article>
          ))}
        </div>
      ) : editingId === null ? (
        <div className="rounded-2xl border border-dashed border-border-strong bg-surface px-6 py-12 text-center">
          <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-surface-muted text-muted-foreground">
            <MapPin className="size-5" aria-hidden="true" />
          </div>
          <p className="mt-4 font-display text-2xl">No saved addresses yet</p>
          <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
            Add a delivery address now and it will be ready at checkout.
          </p>
          <Button type="button" className="mt-5" onClick={startNew}>
            <Plus className="size-4" aria-hidden="true" />
            Add address
          </Button>
        </div>
      ) : null}

      {editingId !== null ? (
        <section className="overflow-hidden rounded-2xl border border-border bg-surface">
          <div className="border-b border-border p-5 sm:p-6">
            <h2 className="font-display text-2xl leading-tight">
              {editingId === "new" ? "New address" : "Edit address"}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {editingId === "new"
                ? "Add a delivery or billing address to use at checkout."
                : "Update the details for this saved address."}
            </p>
          </div>
          <div className="p-5 sm:p-6">
            <form noValidate onSubmit={handleSubmit} className="grid gap-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <Field id="address-label" label="Label" error={fieldErrors.label} required>
                  <Input
                    value={values.label}
                    maxLength={60}
                    placeholder="Home"
                    onChange={(event) => setField("label", event.target.value)}
                  />
                </Field>
                <Field id="address-name" label="Full name" error={fieldErrors.fullName} required>
                  <Input
                    value={values.fullName}
                    maxLength={120}
                    autoComplete="name"
                    onChange={(event) => setField("fullName", event.target.value)}
                  />
                </Field>
              </div>

              <Field id="address-company" label="Company" error={fieldErrors.company}>
                <Input
                  value={values.company}
                  maxLength={120}
                  autoComplete="organization"
                  onChange={(event) => setField("company", event.target.value)}
                />
              </Field>

              <Field id="address-line1" label="Street address" error={fieldErrors.line1} required>
                <Input
                  value={values.line1}
                  maxLength={180}
                  autoComplete="address-line1"
                  onChange={(event) => setField("line1", event.target.value)}
                />
              </Field>

              <Field id="address-line2" label="Apartment or unit" error={fieldErrors.line2}>
                <Input
                  value={values.line2}
                  maxLength={180}
                  autoComplete="address-line2"
                  onChange={(event) => setField("line2", event.target.value)}
                />
              </Field>

              <div className="grid gap-5 sm:grid-cols-2">
                <Field id="address-city" label="City" error={fieldErrors.city} required>
                  <Input
                    value={values.city}
                    maxLength={120}
                    autoComplete="address-level2"
                    onChange={(event) => setField("city", event.target.value)}
                  />
                </Field>
                <Field id="address-region" label="Region or state" error={fieldErrors.region}>
                  <Input
                    value={values.region}
                    maxLength={120}
                    autoComplete="address-level1"
                    onChange={(event) => setField("region", event.target.value)}
                  />
                </Field>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <Field
                  id="address-postal"
                  label="Postal code"
                  error={fieldErrors.postalCode}
                  required
                >
                  <Input
                    value={values.postalCode}
                    maxLength={24}
                    autoComplete="postal-code"
                    onChange={(event) => setField("postalCode", event.target.value)}
                  />
                </Field>
                <Field
                  id="address-country"
                  label="Country code"
                  hint="Two letters, for example NP."
                  error={fieldErrors.countryCode}
                  required
                >
                  <Input
                    value={values.countryCode}
                    maxLength={2}
                    className="uppercase"
                    autoComplete="country"
                    onChange={(event) => setField("countryCode", event.target.value.toUpperCase())}
                  />
                </Field>
              </div>

              <Field id="address-phone" label="Phone" error={fieldErrors.phone}>
                <Input
                  type="tel"
                  value={values.phone}
                  maxLength={40}
                  autoComplete="tel"
                  onChange={(event) => setField("phone", event.target.value)}
                />
              </Field>

              <div className="flex flex-wrap gap-x-6 gap-y-3 rounded-xl border border-border bg-background/60 p-4">
                <div className="flex items-center gap-3">
                  <Checkbox
                    id="address-default-shipping"
                    checked={values.isDefaultShipping}
                    onCheckedChange={(checked) => setField("isDefaultShipping", checked === true)}
                  />
                  <Label htmlFor="address-default-shipping">Default shipping address</Label>
                </div>
                <div className="flex items-center gap-3">
                  <Checkbox
                    id="address-default-billing"
                    checked={values.isDefaultBilling}
                    onCheckedChange={(checked) => setField("isDefaultBilling", checked === true)}
                  />
                  <Label htmlFor="address-default-billing">Default billing address</Label>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <Button type="submit" loading={saving}>
                  Save address
                </Button>
                <Button type="button" variant="ghost" onClick={cancelEdit}>
                  Cancel
                </Button>
              </div>
            </form>
          </div>
        </section>
      ) : null}
    </div>
  );
}
