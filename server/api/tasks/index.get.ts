import type { Task } from '~~/shared/types/task.js';
import { asc, eq } from 'drizzle-orm';

import { tasks } from '~~/server/database/schema';
import { useDatabase } from '~~/server/utils/database';

function toTask(row: typeof tasks.$inferSelect): Task {
  return {
    id: row.id,
    title: row.title,
    project: row.project,
    ...(row.description ? { description: row.description } : {}),
    ...(row.state ? { state: row.state } : {})
  };
}

export default defineEventHandler(async (event): Promise<Task[]> => {
  const project = getQuery(event).project;
  const database = useDatabase();

  if (typeof project === 'string' && project) {
    const rows = await database
      .select()
      .from(tasks)
      .where(eq(tasks.project, project))
      .orderBy(asc(tasks.createdAt), asc(tasks.id));

    return rows.map(toTask);
  }

  const rows = await database
    .select()
    .from(tasks)
    .orderBy(asc(tasks.createdAt), asc(tasks.id));

  return rows.map(toTask);
});
