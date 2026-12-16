"use client";

import {
  Alert,
  AlertDescription,
  Button,
  Checkbox,
  Field,
  Input,
  Label,
  Textarea,
} from "@canaveda/ui";
import { RotateCcw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { requestReturn } from "@/app/(portal)/account/orders/[orderNumber]/actions";

interface ReturnItem {
  id: string;
  productName: string;
  quantity: number;
}

export function ReturnRequestForm({
  orderNumber,
  items,
}: {
  orderNumber: string;
  items: ReturnItem[];
}) {
  const router = useRouter();
  const [selected, setSelected] = useState<Record<string, number>>({});
  const [reason, setReason] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  function toggle(item: ReturnItem, checked: boolean) {
    setSelected((current) => {
      const next = { ...current };

      if (checked) {
        next[item.id] = 1;
      } else {
        delete next[item.id];
      }

      return next;
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setNotice(null);

    const entries = Object.entries(selected);

    if (entries.length === 0) {
      setError("Choose at least one item.");
      return;
    }

    setSaving(true);

    try {
      const result = await requestReturn({
        orderNumber,
        reason,
        items: entries.map(([orderItemId, quantity]) => ({ orderItemId, quantity })),
      });

      if (!result.ok) {
        setError(result.error);
        return;
      }

      setNotice("Return requested. Staff will review it.");
      setSelected({});
      setReason("");
      router.refresh();
    } catch {
      setError("The return could not be requested. Try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="overflow-hidden rounded-2xl border border-border bg-surface">
      <div className="flex items-start gap-3 border-b border-border p-5 sm:p-6">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-surface-muted text-muted-foreground">
          <RotateCcw className="size-4" aria-hidden="true" />
        </span>
        <div>
          <h2 className="font-display text-2xl leading-tight">Request a return</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Staff review every request. Do not send an item before the return is approved.
          </p>
        </div>
      </div>
      <div className="p-5 sm:p-6">
        <form onSubmit={handleSubmit} className="grid gap-5">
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

          <div className="grid gap-2.5">
            {items.map((item) => {
              const checked = item.id in selected;

              return (
                <div
                  key={item.id}
                  className={
                    checked
                      ? "flex flex-wrap items-center gap-4 rounded-xl border border-primary/40 bg-surface-muted/50 p-3.5"
                      : "flex flex-wrap items-center gap-4 rounded-xl border border-border p-3.5"
                  }
                >
                  <Checkbox
                    id={`return-${item.id}`}
                    checked={checked}
                    onCheckedChange={(value) => toggle(item, value === true)}
                  />
                  <Label htmlFor={`return-${item.id}`} className="min-w-0 flex-1">
                    <span className="font-medium">{item.productName}</span>
                    <span className="ml-2 text-xs text-muted-foreground">
                      up to {item.quantity}
                    </span>
                  </Label>
                  {checked ? (
                    <Input
                      type="number"
                      min={1}
                      max={item.quantity}
                      value={selected[item.id] ?? 1}
                      aria-label={`Quantity to return for ${item.productName}`}
                      className="w-24"
                      onChange={(event) =>
                        setSelected((current) => ({
                          ...current,
                          [item.id]: Math.max(
                            1,
                            Math.min(item.quantity, Number(event.target.value)),
                          ),
                        }))
                      }
                    />
                  ) : null}
                </div>
              );
            })}
          </div>

          <Field id="return-reason" label="Reason" required>
            <Textarea
              value={reason}
              rows={3}
              maxLength={1000}
              placeholder="Tell us what went wrong so the studio can help."
              onChange={(event) => setReason(event.target.value)}
            />
          </Field>

          <div>
            <Button type="submit" loading={saving}>
              Send return request
            </Button>
          </div>
        </form>
      </div>
    </section>
  );
}
