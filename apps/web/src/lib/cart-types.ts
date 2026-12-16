export interface CartLine {
  id: string;
  variantId: string;
  productName: string;
  productSlug: string;
  variantTitle: string;
  imageUrl: string | null;
  imageAlt: string;
  unitPriceMinor: number;
  quantity: number;
  lineTotalMinor: number;
  available: number;
  active: boolean;
  currency: string;
}

export interface CartView {
  id: string | null;
  currency: string;
  lines: CartLine[];
  subtotalMinor: number;
  shippingMinor: number;
  taxMinor: number;
  totalMinor: number;
  checkoutReady: boolean;
  checkoutMessage: string | null;
  hasIssues: boolean;
}
