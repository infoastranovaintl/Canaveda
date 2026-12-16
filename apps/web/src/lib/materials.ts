export interface Material {
  readonly name: string;
  readonly type: string;
  readonly summary: string;
}

export const materials: readonly Material[] = [
  {
    name: "Hemp",
    type: "Bast fibre",
    summary: "Strong, durable and suited to textiles and cordage.",
  },
  {
    name: "Nettle",
    type: "Bast fibre",
    summary: "Fine, soft and historically used in Himalayan cloth.",
  },
  {
    name: "Flax",
    type: "Bast fibre",
    summary: "The plant behind linen; crisp, absorbent and long-wearing.",
  },
  {
    name: "Banana",
    type: "Leaf fibre",
    summary: "A soft fibre recovered from the stems of banana plants.",
  },
  {
    name: "Cotton",
    type: "Seed fibre",
    summary: "Soft and breathable, used in everyday woven and knitted cloth.",
  },
  {
    name: "Wool",
    type: "Animal fibre",
    summary: "Warm, resilient and naturally insulating.",
  },
];
