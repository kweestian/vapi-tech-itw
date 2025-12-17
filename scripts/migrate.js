const { readFileSync } = require("fs");
const { join } = require("path");
const { sql } = require("@vercel/postgres");

async function runMigrations() {
  const migrationsDir = join(__dirname, "../lib/db/migrations");
  const migrationFiles = ["001_initial_schema.sql", "002_campaign_mapping.sql"];

  console.log("Running database migrations...");

  for (const file of migrationFiles) {
    const filePath = join(migrationsDir, file);
    const sqlContent = readFileSync(filePath, "utf-8");

    console.log(`Executing ${file}...`);
    try {
      await sql.query(sqlContent);
      console.log(`✓ ${file} completed`);
    } catch (error) {
      if (error.message.includes("already exists")) {
        console.log(`⚠ ${file} - some objects already exist, skipping...`);
      } else {
        console.error(`✗ ${file} failed:`, error.message);
        throw error;
      }
    }
  }

  console.log("All migrations completed!");
}

runMigrations().catch((error) => {
  console.error("Migration failed:", error);
  process.exit(1);
});

