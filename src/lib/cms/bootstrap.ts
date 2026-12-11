export const runtime = "nodejs";
import { ensureDb } from "./schema";
import { ensureSeedAdmin } from "./auth";
import { backfillSeedImages, seedCmsContent } from "./seed-content";

let booted = false;
export async function bootstrapCms() {
  if (booted) return;
  await ensureDb();
  await ensureSeedAdmin();
  await seedCmsContent();
  await backfillSeedImages();
  booted = true;
}

