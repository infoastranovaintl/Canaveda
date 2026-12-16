export interface MaterialEditorial {
  readonly name: string;
  readonly family: string;
  readonly source: string;
  readonly character: string;
  readonly bestFor: string;
  readonly copy: string;
}

/**
 * Curated reference copy for the storefront material library. Kept as a plain
 * map so unknown materials can still fall back to their database record.
 */
export const materialEditorial: Record<string, MaterialEditorial> = {
  hemp: {
    name: "Hemp",
    family: "Bast fibre",
    source: "Outer stem",
    character: "Strong · durable · textured",
    bestFor: "Textiles, cordage and canvas",
    copy: "A strong, versatile bast fibre at the centre of CANAVEDA's material work. Hemp's long outer-stem fibres can be prepared for cloth, cordage and durable everyday textiles.",
  },
  nettle: {
    name: "Nettle",
    family: "Bast fibre",
    source: "Stem",
    character: "Fine · soft · resilient",
    bestFor: "Light cloth and handwoven textiles",
    copy: "A Himalayan bast fibre valued for its fine hand and quiet resilience. Traditionally worked in Himalayan cloth, nettle softens with wear and carries a distinctive natural texture.",
  },
  flax: {
    name: "Flax",
    family: "Bast fibre",
    source: "Stem",
    character: "Crisp · absorbent · long-wearing",
    bestFor: "Linen cloth, layers and home textiles",
    copy: "The plant behind linen, known for crisp structure and breathable strength. Flax brings a cool, dry hand and grows more supple with use and washing.",
  },
  banana: {
    name: "Banana",
    family: "Leaf fibre",
    source: "Leaf sheath",
    character: "Soft · light · breathable",
    bestFor: "Lightweight cloth and blends",
    copy: "A soft fibre recovered from the stems of banana plants. Often treated as a by-product of fruit cultivation, banana fibre gives light, breathable textiles with a natural sheen.",
  },
  cotton: {
    name: "Cotton",
    family: "Seed fibre",
    source: "Seed boll",
    character: "Soft · breathable · familiar",
    bestFor: "Everyday woven and knitted cloth",
    copy: "Soft and breathable, used in everyday woven and knitted cloth. Cotton is the familiar seed fibre that grounds the library, valued for comfort and versatility.",
  },
  wool: {
    name: "Wool",
    family: "Animal fibre",
    source: "Fleece",
    character: "Warm · resilient · insulating",
    bestFor: "Warm layers, knitwear and outerwear",
    copy: "Warm, resilient and naturally insulating. Wool has natural spring and recovers its shape, making it a dependable animal fibre for cool-weather pieces.",
  },
};

export const materialOrder = ["hemp", "nettle", "flax", "banana", "cotton", "wool"] as const;

export function materialRank(slug: string): number {
  const index = materialOrder.indexOf(slug as (typeof materialOrder)[number]);
  return index === -1 ? materialOrder.length : index;
}
