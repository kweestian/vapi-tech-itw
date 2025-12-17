import { sql } from "@vercel/postgres";

if (!process.env.POSTGRES_URL && !process.env.DATABASE_URL) {
  throw new Error(
    "POSTGRES_URL or DATABASE_URL environment variable must be set"
  );
}

export { sql as db };
