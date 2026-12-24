import { drizzle } from 'drizzle-orm/postgres-js';

let database: ReturnType<typeof drizzle> | undefined;

export function useDatabase() {
  const config = useRuntimeConfig();
  const databaseUrl = config.databaseUrl || process.env.DATABASE_URL;

  if (!databaseUrl) {
    throw createError({
      statusCode: 500,
      statusMessage: 'La variable DATABASE_URL est obligatoire.'
    });
  }

  database ??= drizzle(databaseUrl);

  return database;
}
