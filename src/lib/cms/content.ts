// Typed access to CMS content stored in the settings table.
// No content fallbacks: every value comes from the database.

import { getSetting, getPublishedPageBySlug } from "./repo";

export async function requireSetting<T = any>(key: string): Promise<T> {
  const value = await getSetting(key);
  if (value === null || value === undefined) {
    throw new Error(`CMS content "${key}" is missing. Run: npm run db:seed`);
  }
  return value as T;
}

export const getSiteContent = () => requireSetting<any>("site");
export const getHeaderContent = () => requireSetting<any>("header");
export const getFooterContent = () => requireSetting<any>("footer");
export const getMobileNav = () => requireSetting<any[]>("mobileNav");
export const getHomeContent = () => requireSetting<any>("homepage");
export const getFormsContent = () => requireSetting<any>("forms");
export const getUiContent = () => requireSetting<any>("ui");
export const getPageCopy = (slug: string) => requireSetting<any>(`page.${slug}`);

export async function getPublishedPageOrNull(slug: string) {
  return await getPublishedPageBySlug(slug);
}

export function parseList(value: any): string[] {
  if (Array.isArray(value)) return value;
  if (typeof value !== "string") return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}
