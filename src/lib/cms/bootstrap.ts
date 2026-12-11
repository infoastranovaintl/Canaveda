export const runtime = "nodejs";
import { ensureDb } from "./schema";
import { ensureSeedAdmin } from "./auth";
import { seedCmsContent } from "./seed-content";

let booted = false;
export async function bootstrapCms() {
  if (booted) return;
  await ensureDb();
  await ensureSeedAdmin();
  await seedCmsContent();
  booted = true;
}

