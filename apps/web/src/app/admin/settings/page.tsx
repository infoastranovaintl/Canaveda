import { can } from "@canaveda/auth";
import { isRole } from "@canaveda/domain";
import { Container } from "@canaveda/ui";
import type { Metadata } from "next";

import { StoreSettingsForm } from "@/components/admin/settings/store-settings-form";
import { requirePermission } from "@/lib/auth";
import { getStoreSettings, settingsAreReady, toFormValues } from "@/lib/store-settings";

export const metadata: Metadata = {
  title: "Store settings",
};

export const dynamic = "force-dynamic";

export default async function StoreSettingsPage() {
  const session = await requirePermission("settings:read");
  const role = isRole(session.user.role) ? session.user.role : null;
  const settings = await getStoreSettings();

  return (
    <Container className="max-w-4xl py-10 lg:py-14">
      <h1 className="mt-3 font-display text-4xl leading-tight sm:text-5xl">Store settings</h1>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
        These values control checkout totals. No value is guessed for you. Checkout stays closed
        until you set a currency and enable cash on delivery.
      </p>
      <p className="mt-2 text-sm text-muted-foreground">
        Status: {settingsAreReady(settings) ? "checkout ready" : "checkout closed"}
      </p>

      <div className="mt-8">
        <StoreSettingsForm
          initial={toFormValues(settings)}
          canSave={role ? can(role, "settings:update") : false}
        />
      </div>
    </Container>
  );
}
