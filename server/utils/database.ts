import { drizzle } from 'drizzle-orm/postgres-js';

let database: ReturnType<typeof drizzle> | undefined;

export function useDatabase() {
  const config = useRuntimeConfig();

  if (!config.databaseUrl) {
    throw createError({
      statusCode: 500,
      statusMessage: 'La variable DATABASE_URL est obligatoire.'
    });
  }

  database ??= drizzle(config.databaseUrl);

  return database;
}
