export const runtime = "nodejs";
import { ensureDb } from "./schema";
import { ensureSeedAdmin } from "./auth";

let booted = false;
export async function bootstrapCms() {
  if (booted) return;
  await ensureDb();
  await ensureSeedAdmin();
  booted = true;
}
