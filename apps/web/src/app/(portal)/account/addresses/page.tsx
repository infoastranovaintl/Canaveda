import { Container } from "@canaveda/ui";
import type { Metadata } from "next";

import { AddressManager } from "@/components/account/address-manager";
import { getAddresses } from "@/lib/addresses";
import { requireSession } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Addresses",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AddressesPage() {
  const session = await requireSession();
  const addresses = await getAddresses(session.user.id);

  return (
    <main id="main">
      <Container className="py-8 lg:py-12">
        <header>
          <p className="text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase">
            Account
          </p>
          <h1 className="mt-2 font-display text-4xl leading-tight sm:text-5xl">Addresses</h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Save addresses for checkout. One address can be the default for shipping, billing, or
            both.
          </p>
        </header>
        <div className="mt-8">
          <AddressManager addresses={addresses} />
        </div>
      </Container>
    </main>
  );
}
