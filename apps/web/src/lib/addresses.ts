import "server-only";

import { addresses } from "@canaveda/database";
import { asc, eq } from "drizzle-orm";

import { getDb } from "@/lib/db";

export interface AddressItem {
  id: string;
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

export async function getAddresses(userId: string): Promise<AddressItem[]> {
  const rows = await getDb()
    .select()
    .from(addresses)
    .where(eq(addresses.userId, userId))
    .orderBy(asc(addresses.createdAt));

  return rows.map((row) => ({
    id: row.id,
    label: row.label,
    fullName: row.fullName,
    company: row.company ?? "",
    line1: row.line1,
    line2: row.line2 ?? "",
    city: row.city,
    region: row.region ?? "",
    postalCode: row.postalCode,
    countryCode: row.countryCode,
    phone: row.phone ?? "",
    isDefaultShipping: row.isDefaultShipping,
    isDefaultBilling: row.isDefaultBilling,
  }));
}
