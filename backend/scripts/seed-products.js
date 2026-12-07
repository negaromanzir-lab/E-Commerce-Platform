import "dotenv/config";

import { initDb, pool } from "../config/db.js";
import { seedInitialProducts } from "../utils/seedProducts.js";

async function main() {
  const force = process.argv.includes("--force");
  await initDb();
  const result = await seedInitialProducts({ force });
  if (result.seeded) {
    console.log(`Seeded ${result.insertedCount} products into PostgreSQL.`);
  } else {
    console.log(
      `Skipped seeding: ${result.existingCount} products already exist.`,
    );
  }
}

main()
  .catch((error) => {
    console.error("Failed to seed products:", error);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
