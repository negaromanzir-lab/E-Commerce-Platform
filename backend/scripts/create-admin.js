import "dotenv/config";

import { initDb, pool } from "../config/db.js";
import {
  createUser,
  findUserByEmail,
  promoteUserToAdmin,
} from "../models/User.js";

async function main() {
  const [, , emailArg, passwordArg, nameArg] = process.argv;
  const email = String(emailArg || "").trim().toLowerCase();

  if (!email) {
    console.error(
      "Usage: npm run create-admin -- <email> [password] [name]",
    );
    process.exitCode = 1;
    return;
  }

  await initDb();

  const existing = await findUserByEmail(email);
  if (existing) {
    await promoteUserToAdmin(email);
    console.log(`Promoted existing user ${email} to admin.`);
  } else {
    if (!passwordArg || passwordArg.length < 6) {
      console.error(
        "A password of at least 6 characters is required to create a new admin user.",
      );
      process.exitCode = 1;
      return;
    }
    await createUser({
      name: nameArg || "Admin",
      email,
      password: passwordArg,
      role: "admin",
    });
    console.log(`Created new admin user ${email}.`);
  }
}

main()
  .catch((error) => {
    console.error("Failed to create/promote admin:", error);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
