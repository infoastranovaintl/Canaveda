"use client";

import { storeSettingsSchema } from "@canaveda/validation";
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
  Switch,
} from "@canaveda/ui";
import { useState, type FormEvent } from "react";

import { saveStoreSettings } from "@/app/admin/settings/actions";
import type { StoreSettingsFormValues } from "@/lib/store-settings";

export function StoreSettingsForm({
  initial,
  canSave,
}: {
  initial: StoreSettingsFormValues;
  canSave: boolean;
}) {
  const [values, setValues] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  function setField<K extends keyof StoreSettingsFormValues>(
    key: K,
    value: StoreSettingsFormValues[K],
  ) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setNotice(null);
    setFieldErrors({});

    const parsed = storeSettingsSchema.safeParse(values);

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
      const result = await saveStoreSettings(parsed.data);

      if (!result.ok) {
        setError(result.error);
        return;
      }

      setNotice("Store settings saved.");
    } catch {
      setError("The settings could not be saved. Check the connection and try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit}>
      {!canSave ? (
        <Alert className="mb-6">
          <AlertDescription>
            Your role can view these settings but not change them.
          </AlertDescription>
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
            <CardTitle>Store and currency</CardTitle>
            <CardDescription>
              The currency is fixed after the first order. Set it before you publish products for
              sale.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field
                id="store-currency"
                label="Currency"
                hint="Three-letter ISO code, for example NPR or USD."
                error={fieldErrors.currency}
                required
              >
                <Input
                  value={values.currency}
                  maxLength={3}
                  className="uppercase"
                  placeholder="NPR"
                  onChange={(event) => setField("currency", event.target.value.toUpperCase())}
                />
              </Field>

              <Field
                id="store-support-email"
                label="Support email"
                hint="Optional. Shown only where the store needs a contact address."
                error={fieldErrors.supportEmail}
              >
                <Input
                  type="email"
                  value={values.supportEmail}
                  maxLength={254}
                  onChange={(event) => setField("supportEmail", event.target.value)}
                />
              </Field>
            </div>

            <Field
              id="store-shipping"
              label="Flat shipping amount"
              hint="Added to every order. Enter 0 for free shipping."
              error={fieldErrors.shippingFlat}
            >
              <Input
                value={values.shippingFlat}
                inputMode="decimal"
                maxLength={24}
                onChange={(event) => setField("shippingFlat", event.target.value)}
              />
            </Field>

            <Field
              id="store-tax"
              label="Tax rate"
              hint="Percent added to the subtotal. Enter 0 if tax is not added at checkout."
              error={fieldErrors.taxRatePercent}
            >
              <Input
                value={values.taxRatePercent}
                inputMode="decimal"
                maxLength={8}
                onChange={(event) => setField("taxRatePercent", event.target.value)}
              />
            </Field>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Checkout and payment</CardTitle>
            <CardDescription>
              Online payment is not connected. Checkout can use cash on delivery only.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <Label htmlFor="store-checkout">Enable checkout</Label>
                <p className="mt-1 text-sm text-muted-foreground">
                  Customers can place orders only when this is on.
                </p>
              </div>
              <Switch
                id="store-checkout"
                checked={values.checkoutEnabled}
                onCheckedChange={(checked) => setField("checkoutEnabled", checked)}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-5">
              <div>
                <Label htmlFor="store-cod">Cash on delivery</Label>
                <p className="mt-1 text-sm text-muted-foreground">
                  The order is recorded with payment pending. Staff confirm payment later.
                </p>
              </div>
              <Switch
                id="store-cod"
                checked={values.codEnabled}
                onCheckedChange={(checked) => setField("codEnabled", checked)}
              />
            </div>

            {values.checkoutEnabled && !values.codEnabled ? (
              <Alert>
                <AlertDescription>
                  Checkout needs cash on delivery until an online payment provider is connected.
                </AlertDescription>
              </Alert>
            ) : null}
          </CardContent>
        </Card>

        <Button type="submit" loading={saving}>
          Save settings
        </Button>
      </fieldset>
    </form>
  );
}
