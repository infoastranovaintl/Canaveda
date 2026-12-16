import { parseServerEnv } from "@canaveda/config";

export function getSiteUrl(): URL {
  return new URL(parseServerEnv().NEXT_PUBLIC_APP_URL);
}
