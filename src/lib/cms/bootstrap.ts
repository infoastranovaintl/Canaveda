export const runtime = "nodejs";
import { ensureDb } from "./schema";
import { ensureSeedAdmin } from "./auth";
import { seedCmsContent } from "./seed-content";

let booted = false;
export function bootstrapCms() {
  if (booted) return;
  ensureDb();
  ensureSeedAdmin();
  seedCmsContent();
  booted = true;
}

