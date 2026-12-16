import { createDatabase } from "./client";
import { materialSeed, productSeed, seedDatabase } from "./seed";

const url = process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL;

if (!url) {
  throw new Error("Set DATABASE_URL_UNPOOLED or DATABASE_URL before seeding.");
}

const db = createDatabase(url);

await seedDatabase(db);

console.log(`Seeded ${materialSeed.length} materials and ${productSeed.length} products.`);
