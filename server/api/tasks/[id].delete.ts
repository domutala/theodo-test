import { eq } from 'drizzle-orm';

import { tasks } from '~~/server/database/schema';
import { useDatabase } from '~~/server/utils/database';

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id');

  if (!id) {
    throw createError({ statusCode: 400, statusMessage: 'Identifiant invalide.' });
  }

  const database = useDatabase();
  await database.delete(tasks).where(eq(tasks.id, id));

  return { success: true };
});
