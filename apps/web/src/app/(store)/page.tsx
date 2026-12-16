import type { Metadata } from "next";

import { CollectionShowcase } from "@/components/store/collection-showcase";
import { DirectionPanel } from "@/components/store/direction-panel";
import { HeroCarousel } from "@/components/store/hero-carousel";
import { MaterialSection } from "@/components/store/material-section";
import { ProductExpandSection } from "@/components/store/product-expand-section";

export const metadata: Metadata = {
  title: "Natural fibre, considered",
  description:
    "CANAVEDA works with hemp, nettle, flax, banana fibre and other natural fibres. A Nepal-associated natural-fibre company building considered textile products.",
  alternates: {
    canonical: "/",
  },
};

export const dynamic = "force-dynamic";

export default function HomePage() {
  return (
    <main id="main">
      <HeroCarousel />
      <ProductExpandSection />
      <MaterialSection />
      <CollectionShowcase />
      <DirectionPanel />
    </main>
  );
}
